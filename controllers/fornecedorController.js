// controllers/fornecedorController.js
const Fornecedor = require('../models/Fornecedor');

function wantsJSON(req) {
  return (req.get('Accept') || '').includes('application/json') || req.xhr;
}

exports.listar = async (req, res) => {
  try {
    const fornecedores = await Fornecedor.findAll();

    if (wantsJSON(req)) return res.json(fornecedores);

    // ⬇️ Importante: passa a sessão para o header mostrar avatar/nome
    res.render('admin/fornecedores', {
      fornecedores,
      user: req.session.user
    });
  } catch (err) {
    console.error('listar fornecedores:', err);
    if (wantsJSON(req)) return res.status(500).json({ error: 'Erro ao listar fornecedores' });
    res.status(500).send('Erro ao listar fornecedores');
  }
};

exports.buscar = async (req, res) => {
  try {
    const fornecedor = await Fornecedor.findById(req.params.id);
    if (!fornecedor) {
      if (wantsJSON(req)) return res.status(404).json({ error: 'Fornecedor não encontrado' });
      return res.status(404).send('Fornecedor não encontrado');
    }
    res.json(fornecedor);
  } catch (err) {
    console.error('buscar fornecedor:', err);
    res.status(500).json({ error: 'Erro ao buscar fornecedor' });
  }
};

exports.criar = async (req, res) => {
  try {
    const id = await Fornecedor.create(req.body);
    if (wantsJSON(req)) return res.status(201).json({ id });
    res.redirect('/admin/fornecedores');
  } catch (err) {
    console.error('criar fornecedor:', err);
    const msg = err?.message || 'Erro ao criar fornecedor';
    if (wantsJSON(req)) return res.status(500).json({ error: msg });
    res.status(500).send(msg);
  }
};

exports.atualizar = async (req, res) => {
  try {
    await Fornecedor.update(req.params.id, req.body);
    if (wantsJSON(req)) return res.json({ ok: true });
    res.redirect('/admin/fornecedores');
  } catch (err) {
    console.error('atualizar fornecedor:', err);
    const msg = err?.message || 'Erro ao atualizar fornecedor';
    if (wantsJSON(req)) return res.status(500).json({ error: msg });
    res.status(500).send(msg);
  }
};

exports.deletar = async (req, res) => {
  try {
    await Fornecedor.delete(req.params.id);
    if (wantsJSON(req)) return res.json({ ok: true });
    res.redirect('/admin/fornecedores');
  } catch (err) {
    console.error('deletar fornecedor:', err);
    const msg = err?.message || 'Erro ao deletar fornecedor';
    if (wantsJSON(req)) return res.status(500).json({ error: msg });
    res.status(500).send(msg);
  }
};
