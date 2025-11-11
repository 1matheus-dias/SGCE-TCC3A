const express = require('express');
const router = express.Router();

// Rota GET para exibir a página de atrativos
router.get('/', (req, res) => {
  res.render('usuarios/atrativos');
});

module.exports = router;
