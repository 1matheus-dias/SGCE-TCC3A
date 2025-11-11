// controllers/estoqueController.js
const Estoque = require('../models/Estoque');

function wantsJSON(req) {
  return (req.get('Accept') || '').includes('application/json') || req.xhr;
}

exports.listar = async (req, res) => {
  try {
    const estoque = await Estoque.findAll();
    if (wantsJSON(req)) return res.json(estoque);
    res.render('admin/estoque', { estoque, user: req.session.user });
  } catch (err) {
    console.error('listar estoque:', err);
    if (wantsJSON(req)) return res.status(500).json({ error: 'Erro ao listar estoque' });
    res.status(500).send('Erro ao listar estoque');
  }
};

exports.buscar = async (req, res) => {
  try {
    const item = await Estoque.findById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Item não encontrado' });
    res.json(item);
  } catch (err) {
    console.error('buscar estoque:', err);
    res.status(500).json({ error: 'Erro ao buscar item' });
  }
};

exports.criar = async (req, res) => {
  try {
    let { data } = req.body;
    if (typeof data === 'string') data = data.slice(0,10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data || '')) {
      return res.status(400).json({ error: 'data inválida (use YYYY-MM-DD)' });
    }
    const id = await Estoque.create({ ...req.body, data });
    if (wantsJSON(req)) return res.status(201).json({ id });
    res.redirect('/admin/estoque');
  } catch (err) {
    console.error('criar estoque:', err);
    const msg = err?.message || 'Erro ao criar item';
    if (wantsJSON(req)) return res.status(500).json({ error: msg });
    res.status(500).send(msg);
  }
};

exports.atualizar = async (req, res) => {
  try {
    let { data } = req.body;
    if (typeof data === 'string') data = data.slice(0,10);
    if (data && !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
      return res.status(400).json({ error: 'data inválida (use YYYY-MM-DD)' });
    }
    await Estoque.update(req.params.id, { ...req.body, data });
    if (wantsJSON(req)) return res.json({ ok: true });
    res.redirect('/admin/estoque');
  } catch (err) {
    console.error('atualizar estoque:', err);
    const msg = err?.message || 'Erro ao atualizar item';
    if (wantsJSON(req)) return res.status(500).json({ error: msg });
    res.status(500).send(msg);
  }
};

exports.deletar = async (req, res) => {
  try {
    await Estoque.delete(req.params.id);
    if (wantsJSON(req)) return res.json({ ok: true });
    res.redirect('/admin/estoque');
  } catch (err) {
    console.error('deletar estoque:', err);
    const msg = err?.message || 'Erro ao deletar item';
    if (wantsJSON(req)) return res.status(500).json({ error: msg });
    res.status(500).send(msg);
  }
};
