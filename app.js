// app.js
const express = require('express');
const path = require('path');
const methodOverride = require('method-override');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const mysql = require('mysql2/promise');
const multer = require('multer');
const fs = require('fs');
require('dotenv').config();

const app = express();

/* ====== VIEW & STATIC ====== */
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// Versão de assets para cache-busting (garante carregar CSS/JS atualizados)
const ASSET_VERSION = process.env.ASSET_VERSION || String(Date.now());

/* ====== FAVICON (serve em todas as páginas) ====== */
const favDir = path.join(__dirname, 'public', 'imagens');
const favIco = path.join(favDir, 'favicon.ico');
const favPng = path.join(favDir, 'favicon.png');
const favSvg = path.join(favDir, 'favicon.svg');

const FAVICON_HREF =
  fs.existsSync(favIco) ? '/imagens/favicon.ico' :
  fs.existsSync(favPng) ? '/imagens/favicon.png' :
  fs.existsSync(favSvg) ? '/imagens/favicon.svg' :
  null;

// Servir caminhos comuns se existirem
if (fs.existsSync(favIco)) app.use('/favicon.ico', express.static(favIco, { maxAge: '30d' }));
if (fs.existsSync(favPng)) app.use('/favicon.png', express.static(favPng, { maxAge: '30d' }));
if (fs.existsSync(favSvg)) app.use('/favicon.svg', express.static(favSvg, { maxAge: '30d' }));

// Fallback: se pedirem /favicon.ico mas só existir PNG/SVG, entrega mesmo assim
if (!fs.existsSync(favIco)) {
  if (fs.existsSync(favPng)) {
    app.get('/favicon.ico', (req, res) => res.sendFile(favPng));
  } else if (fs.existsSync(favSvg)) {
    app.get('/favicon.ico', (req, res) => res.sendFile(favSvg));
  }
}

// Static com cache control e sem cache pros arquivos do header
app.use(express.static(path.join(__dirname, 'public'), {
  etag: true,
  lastModified: true,
  maxAge: '7d',
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('/css/header_main.css') || filePath.endsWith('/js/header_main.js')) {
      res.setHeader('Cache-Control', 'no-store');
    }
  }
}));

/* ====== PARSERS (nativos) ====== */
app.use(express.urlencoded({ extended: true })); // NECESSÁRIO p/ forms x-www-form-urlencoded
app.use(express.json());

/* ====== METHOD OVERRIDE ====== */
app.use(methodOverride((req, res) => {
  if (req.query && req.query._method) return req.query._method;
  if (req.body && typeof req.body === 'object' && '_method' in req.body) {
    const method = req.body._method;
    delete req.body._method;
    return method;
  }
  return undefined;
}));

/* ====== DB POOL ====== */
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'celeirodb',
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true,
  charset: 'utf8mb4' // boa prática
});
app.locals.db = pool;

/* ====== SESSÃO ====== */
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 8 } // 8h
}));

/* Dados de auth + path atual + assets nos templates EJS */
app.use((req, res, next) => {
  res.locals.isAuth = !!req.session.user;
  res.locals.user = req.session.user || null;
  res.locals.path = req.originalUrl || '';
  res.locals.assetVersion = ASSET_VERSION;
  // body flag (se você usar no layout) — JS também adiciona automaticamente quando o header existe
  res.locals.hasFixedHeader = req.path.startsWith('/admin');

  // Favicon exposto às views e enviado como Link header
  res.locals.faviconHref = FAVICON_HREF;
  if (FAVICON_HREF) res.setHeader('Link', `<${FAVICON_HREF}>; rel="icon"`);

  next();
});

/* ====== AUTH HELPERS ====== */
function requireAuth(req, res, next) {
  if (req.session.user) return next();
  return res.redirect('/admin/login');
}

/* Valida senha guardada em admins.senhaHash */
async function verifyPassword(stored, plain) {
  if (!stored) return false;
  const s = String(stored);

  if (s.startsWith('sha256:')) {
    const hex = crypto.createHash('sha256').update(plain).digest('hex');
    return hex.toLowerCase() === s.slice(7).toLowerCase();
  }
  if (s.startsWith('bcrypt:')) {
    const hash = s.slice(7);
    return bcrypt.compare(plain, hash);
  }
  if (s.startsWith('$2a$') || s.startsWith('$2b$') || s.startsWith('$2y$')) {
    return bcrypt.compare(plain, s);
  }
  if (s.startsWith('plain:')) {
    return plain === s.slice(6);
  }
  return false;
}

/* ====== ROTAS PÚBLICAS ====== */
const indexRoutes = require('./routes/indexRoutes');
const atrativosRoutes = require('./routes/atrativosRoutes');
const galeriaRoutes = require('./routes/galeriaRoutes'); // tem GET / e GET /list
const localizacaoRoutes = require('./routes/localizacaoRoutes');
const oceleiroRoutes = require('./routes/oceleiroRoutes');
const faleconoscoRoutes = require('./routes/faleconoscoRoutes');

// ROTAS ESPECÍFICAS PRIMEIRO
app.use('/atrativos', atrativosRoutes);
app.use('/galeriafotos', galeriaRoutes);
app.use('/localizacao', localizacaoRoutes);
app.use('/oceleiro', oceleiroRoutes);
app.use('/faleconosco', faleconoscoRoutes);
// POR ÚLTIMO a '/' genérica
app.use('/', indexRoutes);

/* ====== LOGIN (GET) ====== */
app.get('/admin/login', (req, res) => {
  if (req.session.user) return res.redirect('/admin/agenda');
  res.render('admin/index', { error: null });
});
app.get('/admin/index.ejs', (req, res) => {
  if (req.session.user) return res.redirect('/admin/agenda');
  const error = req.query.error ? 'Não existe essa conta ou foi digitado algo errado.' : null;
  res.render('admin/index', { error });
});

/* ====== LOGIN (POST) usando tabela admins ====== */
app.post('/admin/login', async (req, res) => {
  const login = (req.body.login || '').trim().toLowerCase();
  const password = req.body.password || '';

  try {
    const [rows] = await pool.query(
      `SELECT id, nome, email, senhaHash, foto
         FROM admins
        WHERE LOWER(email) = ? OR LOWER(nome) = ?
        LIMIT 1`,
      [login, login]
    );

    const admin = rows[0];
    if (!admin) {
      return res.status(401).render('admin/index', {
        error: 'Não existe essa conta ou foi digitado algo errado.'
      });
    }

    const ok = await verifyPassword(admin.senhaHash, password);
    if (!ok) {
      return res.status(401).render('admin/index', {
        error: 'Não existe essa conta ou foi digitado algo errado.'
      });
    }

    req.session.user = {
      id: admin.id,
      nome: admin.nome,
      email: admin.email,
      foto: admin.foto || null
    };
    return res.redirect('/admin/agenda');
  } catch (err) {
    console.error('Erro no login:', err);
    return res.status(500).render('admin/index', {
      error: 'Erro interno ao efetuar login.'
    });
  }
});

/* ====== LOGOUT ====== */
app.post('/admin/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

/* ====== UPLOAD DE FOTO DO ADMIN ====== */
const uploadDir = path.join(__dirname, 'public', 'imagens', 'adm');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = (path.extname(file.originalname) || '').toLowerCase();
    const okExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
    const finalExt = okExt.includes(ext) ? ext : '.png';
    const safe = `adm_${req.session.user?.id || 'x'}_${Date.now()}${finalExt}`;
    cb(null, safe);
  }
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      return cb(new Error('Arquivo inválido: envie uma imagem.'));
    }
    cb(null, true);
  },
  limits: { fileSize: 2 * 1024 * 1024 } // 2MB
});

/* Atualizar foto do perfil */
app.post('/admin/profile/photo', requireAuth, upload.single('foto'), async (req, res) => {
  try {
    const isAjax = req.get('x-requested-with') === 'XMLHttpRequest' || req.query.ajax === '1';

    if (!req.file) {
      const msg = 'Nenhum arquivo enviado.';
      if (isAjax) return res.status(400).json({ ok: false, error: msg });
      return res.redirect((req.get('referer') || '/admin/agenda') + '?uploadError=1');
    }

    const relPath = '/imagens/adm/' + req.file.filename;
    await pool.query('UPDATE admins SET foto=? WHERE id=?', [relPath, req.session.user.id]);
    req.session.user.foto = relPath;

    if (isAjax) {
      return res.json({ ok: true, url: relPath });
    }
    return res.redirect(req.get('referer') || '/admin/agenda');
  } catch (err) {
    console.error('Erro no upload de foto:', err);
    const isAjax = req.get('x-requested-with') === 'XMLHttpRequest' || req.query.ajax === '1';
    if (isAjax) return res.status(500).json({ ok: false, error: 'Falha ao salvar imagem' });
    return res.redirect((req.get('referer') || '/admin/agenda') + '?uploadError=1');
  }
});

/* ====== CONTADOR DE MENSAGENS NÃO LIDAS ====== */
app.use('/admin', requireAuth, async (req, res, next) => {
  try {
    const [r] = await pool.query('SELECT COUNT(*) AS c FROM fale_conosco WHERE lida = 0');
    res.locals.unreadCount = r[0]?.c || 0;
  } catch (e) {
    res.locals.unreadCount = 0;
  }
  next();
});

/* ====== ROTAS ADMIN (PROTEGIDAS) ====== */
const agendaRoutes = require('./routes/agendaRoutes');
const clienteRoutes = require('./routes/clienteRoutes');
const contratoRoutes = require('./routes/contratoRoutes');
const fornecedorRoutes = require('./routes/fornecedorRoutes');
const dataRoutes = require('./routes/dataRoutes');
const estoqueRoutes = require('./routes/estoqueRoutes');
const arquivadoRoutes = require('./routes/arquivadoRoutes');
const mensagensRoutes = require('./routes/mensagensRoutes');
// galeria admin
const adminGaleriaRoutes = require('./routes/adminGaleriaRoutes');

app.get('/admin', requireAuth, (req, res) => res.redirect('/admin/agenda'));

app.use('/admin/agenda', requireAuth, agendaRoutes);
app.use('/admin/clientes', requireAuth, clienteRoutes);
app.use('/admin/contratos', requireAuth, contratoRoutes);
app.use('/admin/fornecedores', requireAuth, fornecedorRoutes);
app.use('/admin/datas', requireAuth, dataRoutes);
app.use('/admin/estoque', requireAuth, estoqueRoutes);
app.use('/admin/arquivados', requireAuth, arquivadoRoutes);
app.use('/admin/mensagens', requireAuth, mensagensRoutes);
app.use('/admin/galeria', requireAuth, adminGaleriaRoutes);

/* // 404 opcional
// app.use((req, res) => { res.status(404).render('404'); });
*/

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
