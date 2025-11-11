const Contrato = require('../models/Contrato');

exports.listar = async (req, res) => {
  try {
    const contratos = await Contrato.findAll();
    res.render('admin/contratos', { contratos });
  } catch (err) {
    res.status(500).send('Erro ao listar contratos');
  }
};

exports.buscar = async (req, res) => {
  try {
    const contrato = await Contrato.findById(req.params.id);
    if (!contrato) return res.status(404).send('Contrato não encontrado');
    res.json(contrato);
  } catch (err) {
    res.status(500).send('Erro ao buscar contrato');
  }
};

exports.criar = async (req, res) => {
  try {
    await Contrato.create(req.body);
    res.redirect('/admin/contratos');
  } catch (err) {
    res.status(500).send('Erro ao criar contrato');
  }
};

exports.atualizar = async (req, res) => {
  try {
    await Contrato.update(req.params.id, req.body);
    res.redirect('/admin/contratos');
  } catch (err) {
    res.status(500).send('Erro ao atualizar contrato');
  }
};

exports.deletar = async (req, res) => {
  try {
    await Contrato.delete(req.params.id);
    res.redirect('/admin/contratos');
  } catch (err) {
    res.status(500).send('Erro ao deletar contrato');
  }
};
