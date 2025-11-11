// routes/adminGaleriaRoutes.js
const express = require('express');
const path = require('path');
const fs = require('fs').promises;
const fssync = require('fs');
const multer = require('multer');

const router = express.Router();

// === Configs ===
const GALERIA_DIR = path.join(__dirname, '..', 'public', 'imagens', 'imgs', 'galeria');
const SUPORTADAS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

// garante que a pasta existe
if (!fssync.existsSync(GALERIA_DIR)) {
  fssync.mkdirSync(GALERIA_DIR, { recursive: true });
}

/* ===== helpers ===== */
async function listarArquivosGaleria() {
  const files = await fs.readdir(GALERIA_DIR);
  return files
    .filter((f) => /^foto\d+\.(jpg|jpeg|png|webp)$/i.test(f))
    .map((f) => {
      const m = f.match(/^foto(\d+)\.(jpg|jpeg|png|webp)$/i);
      const numero = m ? parseInt(m[1], 10) : null;
      return { arquivo: f, numero, url: `/imagens/imgs/galeria/${f}` };
    })
    .sort((a, b) => (a.numero || 0) - (b.numero || 0));
}

// menor número positivo livre
async function proximoNumeroDisponivel() {
  const usados = new Set((await listarArquivosGaleria()).map(x => x.numero));
  let n = 1;
  while (usados.has(n)) n++;
  return n;
}

// Multer (memória)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!SUPORTADAS.has(ext)) return cb(new Error('Formato não suportado.'));
    cb(null, true);
  },
});

/* ===== View ===== */
// renderiza views/admin/admingaleria.ejs
router.get('/', (req, res) => {
  res.render('admin/adminGaleria');
});

/* ===== APIs ===== */

// Listar
router.get('/list', async (req, res) => {
  try {
    const lista = await listarArquivosGaleria();
    res.json({ ok: true, fotos: lista });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, erro: 'Falha ao listar' });
  }
});

// Upload (campo: "foto")
router.post('/upload', upload.single('foto'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ ok: false, erro: 'Arquivo obrigatório.' });
    const ext = path.extname(req.file.originalname).toLowerCase();
    if (!SUPORTADAS.has(ext)) return res.status(400).json({ ok: false, erro: 'Formato não suportado.' });

    const n = await proximoNumeroDisponivel();
    const nomeArquivo = `foto${n}${ext}`;
    await fs.writeFile(path.join(GALERIA_DIR, nomeArquivo), req.file.buffer);

    return res.json({ ok: true, arquivo: nomeArquivo, url: `/imagens/imgs/galeria/${nomeArquivo}` });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, erro: e.message || 'Falha no upload' });
  }
});

// ===== Delete handler reutilizável =====
async function deletarArquivo(req, res) {
  try {
    const base = req.params.arquivo;
    if (!/^foto\d+\.(jpg|jpeg|png|webp)$/i.test(base)) {
      return res.status(400).json({ ok: false, erro: 'Nome inválido.' });
    }

    // caminho seguro (sem escape da pasta)
    const alvo = path.resolve(GALERIA_DIR, base);
    const rel = path.relative(GALERIA_DIR, alvo);
    if (rel.startsWith('..') || path.isAbsolute(rel)) {
      return res.status(400).json({ ok: false, erro: 'Caminho inválido.' });
    }

    await fs.unlink(alvo);
    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    if (e.code === 'ENOENT') return res.status(404).json({ ok: false, erro: 'Arquivo não encontrado.' });
    res.status(500).json({ ok: false, erro: 'Falha ao deletar.' });
  }
}

// Deletar (DELETE)
router.delete('/delete/:arquivo', deletarArquivo);

// Suporte a POST com _method=DELETE (mesmo padrão do agendaRoutes)
router.post('/delete/:arquivo', (req, res) => {
  const over = (req.query._method || req.body?._method || '').toString().toUpperCase();
  if (over === 'DELETE') return deletarArquivo(req, res);
  return res.status(405).send('Método não permitido para esta rota.');
});

module.exports = router;
