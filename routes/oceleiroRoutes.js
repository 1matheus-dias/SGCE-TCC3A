const express = require('express');
const router = express.Router();

// Rota para a página "O Celeiro"
router.get('/', (req, res) => {
  res.render('usuarios/oceleiro'); // Certifique-se que o arquivo está em views/usuarios/oceleiro.ejs
});

module.exports = router;
