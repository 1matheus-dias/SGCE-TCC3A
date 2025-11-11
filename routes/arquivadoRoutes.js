const express = require('express');
const router = express.Router();
const arquivadoController = require('../controllers/arquivadoController');

router.get('/', arquivadoController.listar);
router.get('/:id', arquivadoController.buscar);
router.post('/', arquivadoController.criar);
router.delete('/:id', arquivadoController.deletar);

module.exports = router;
