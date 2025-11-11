// controllers/clienteController.js
const Cliente = require('../models/Cliente');
const Evento  = require('../models/Evento'); // para /:id/eventos

function wantsJSON(req) {
  return (req.get('Accept') || '').includes('application/json') || req.xhr;
}

exports.listar = async (req, res) => {
  try {
    const clientes = await Cliente.findAll();

    // Igual ao Estoque: se pediu JSON, devolve JSON; senão renderiza e PASSA a sessão como user
    if (wantsJSON(req)) return res.json(clientes);

    res.render('admin/clientes', {
      clientes,
      user: req.session.user   // <- igual ao estoque
    });
  } catch (err) {
    console.error('listar clientes:', err);
    if (wantsJSON(req)) return res.status(500).json({ error: 'Erro ao listar clientes' });
    res.status(500).send('Erro ao listar clientes');
  }
};

exports.buscar = async (req, res) => {
  try {
    const cliente = await Cliente.findById(req.params.id);
    if (!cliente) return res.status(404).json({ error: 'Cliente não encontrado' });
    res.json(cliente);
  } catch (err) {
    console.error('buscar cliente:', err);
    res.status(500).json({ error: 'Erro ao buscar cliente' });
  }
};

exports.criar = async (req, res) => {
  try {
    const id = await Cliente.create(req.body);
    if (wantsJSON(req)) return res.status(201).json({ id });
    res.redirect('/admin/clientes');
  } catch (err) {
    console.error('criar cliente:', err);
    const msg = err?.message || 'Erro ao criar cliente';
    if (wantsJSON(req)) return res.status(500).json({ error: msg });
    res.status(500).send(msg);
  }
};

exports.atualizar = async (req, res) => {
  try {
    await Cliente.update(req.params.id, req.body);
    if (wantsJSON(req)) return res.json({ ok: true });
    res.redirect('/admin/clientes');
  } catch (err) {
    console.error('atualizar cliente:', err);
    if (wantsJSON(req)) return res.status(500).json({ error: 'Erro ao atualizar cliente' });
    res.status(500).send('Erro ao atualizar cliente');
  }
};

exports.deletar = async (req, res) => {
  try {
    await Cliente.delete(req.params.id);
    if (wantsJSON(req)) return res.json({ ok: true });
    res.redirect('/admin/clientes');
  } catch (err) {
    console.error('deletar cliente:', err);
    if (wantsJSON(req)) return res.status(500).json({ error: 'Erro ao deletar cliente' });
    res.status(500).send('Erro ao deletar cliente');
  }
};

// /admin/clientes/:id/eventos
exports.listarEventosDoCliente = async (req, res) => {
  try {
    const clienteId = req.params.id;
    const eventos = await Evento.findByClienteId(clienteId);
    res.json(eventos);
  } catch (err) {
    console.error('Erro ao listar eventos do cliente:', err);
    res.status(500).json({ error: 'Erro ao listar eventos do cliente' });
  }
};
