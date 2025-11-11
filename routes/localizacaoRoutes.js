const express = require('express');
const router = express.Router();

// Rota para página Localização
router.get('/', (req, res) => {
  res.render('usuarios/localizacao'); // Assumindo views/usuarios/localizacao.ejs
});

module.exports = router;
