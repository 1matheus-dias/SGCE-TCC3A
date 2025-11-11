const express = require('express');
const router = express.Router();
const estoqueController = require('../controllers/estoqueController');

router.get('/', estoqueController.listar);
router.get('/:id', estoqueController.buscar);

router.post('/', express.json(), estoqueController.criar);
router.put('/:id', express.json(), estoqueController.atualizar);
router.delete('/:id', estoqueController.deletar);

module.exports = router;
