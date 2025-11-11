const express = require('express');
const router = express.Router();
const eventoController = require('../controllers/eventoController');

router.get('/', eventoController.listar);
router.get('/:id', eventoController.buscar);
router.post('/', eventoController.criar);
router.put('/:id', eventoController.atualizar);
router.delete('/:id', eventoController.deletar);

// Rota para arquivar evento
router.put('/:id/arquivar', eventoController.arquivar);

module.exports = router;
