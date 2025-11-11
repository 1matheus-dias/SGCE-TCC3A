const express = require('express');
const router = express.Router();
const fornecedorController = require('../controllers/fornecedorController');

router.get('/', fornecedorController.listar);
router.get('/:id', fornecedorController.buscar);

router.post('/', express.json(), fornecedorController.criar);
router.put('/:id', express.json(), fornecedorController.atualizar);

// DELETE
router.delete('/:id', fornecedorController.deletar);

module.exports = router;
