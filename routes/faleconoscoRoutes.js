const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/faleconoscoController');

// GET: página
router.get('/', ctrl.exibirFormulario);

// POST: salva no DB
router.post('/', ctrl.enviarMensagem);

module.exports = router;
