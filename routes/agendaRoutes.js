const express = require('express');
const router = express.Router();
const agendaController = require('../controllers/agendaController');

router.get('/eventos.json', agendaController.listarEventosJSON);

router.get('/', agendaController.listarEventos);

router.get('/:id(\\d+)', agendaController.buscarEvento);

router.post('/eventos', agendaController.criarEvento);
router.put('/eventos/:id(\\d+)', agendaController.atualizarEvento);
router.delete('/eventos/:id(\\d+)', agendaController.excluirEvento);

router.post('/eventos/:id(\\d+)', (req, res) => {
  const over = (req.query._method || req.body?._method || '').toString().toUpperCase();
  if (over === 'PUT')    return agendaController.atualizarEvento(req, res);
  if (over === 'DELETE') return agendaController.excluirEvento(req, res);
  return res.status(405).send('Método não permitido para esta rota.');
});

module.exports = router;
