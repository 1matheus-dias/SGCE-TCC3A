const express = require('express');
const router = express.Router();

// Rota home do site para clientes
router.get('/', (req, res) => {
  res.render('usuarios/index'); // considerando o arquivo salvo em views/usuarios/index.ejs
});

module.exports = router;
