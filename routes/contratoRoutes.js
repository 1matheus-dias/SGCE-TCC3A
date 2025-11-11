const express = require('express');
const router = express.Router();
const contratoController = require('../controllers/contratoController');

router.get('/', contratoController.listar);
router.get('/:id', contratoController.buscar);
router.post('/', contratoController.criar);
router.put('/:id', contratoController.atualizar);
router.delete('/:id', contratoController.deletar);

module.exports = router;
