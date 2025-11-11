// routes/clientes.js
const express = require('express');
const methodOverride = require('method-override');
const router = express.Router();

const clienteController = require('../controllers/clienteController');

router.use(methodOverride('_method'));

router.get('/', clienteController.listar);
router.get('/:id', clienteController.buscar);

router.get('/:id/eventos', clienteController.listarEventosDoCliente);

router.post('/', clienteController.criar);
router.put('/:id', clienteController.atualizar);
router.delete('/:id', clienteController.deletar);

module.exports = router;
