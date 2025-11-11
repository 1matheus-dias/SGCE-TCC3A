// routes/galeriaRoutes.js
const express = require('express');
const path = require('path');
const fs = require('fs').promises;

const router = express.Router();

// mesmo diretório usado no admin
const GALERIA_DIR = path.join(__dirname, '..', 'public', 'imagens', 'imgs', 'galeria');

// helper para listar arquivos válidos (fotoN.ext)
async function listarArquivosGaleria() {
  const files = await fs.readdir(GALERIA_DIR);
  return files
    .filter(f => /^foto\d+\.(jpg|jpeg|png|webp)$/i.test(f))
    .map(f => {
      const m = f.match(/^foto(\d+)\.(jpg|jpeg|png|webp)$/i);
      const numero = m ? parseInt(m[1], 10) : null;
      return { arquivo: f, numero, url: `/imagens/imgs/galeria/${f}` };
    })
    .sort((a, b) => (a.numero || 0) - (b.numero || 0));
}

// Página pública
router.get('/', (req, res) => {
  // views/usuarios/galeriafotos.ejs
  res.render('usuarios/galeriafotos');
});

// JSON consumido pelo public/js/galeria.js
router.get('/list', async (req, res) => {
  try {
    const fotos = await listarArquivosGaleria();
    res.json({ ok: true, fotos });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, erro: 'Falha ao listar galeria.' });
  }
});

module.exports = router;
