// controllers/arquivadoController.js
const Arquivado = require('../models/Arquivado');

function wantsJSON(req) {
  return (req.get('Accept') || '').includes('application/json') || req.xhr;
}

exports.listar = async (req, res) => {
  try {
    const arquivados = await Arquivado.findAll();

    // Se pedirem JSON
    if (wantsJSON(req)) return res.json(arquivados);

    res.render('admin/arquivados', {
      // a view usa qualquer um destes nomes; mandamos ambos
      arquivados,
      eventosArquivados: arquivados,

      // header_main e links usam estes:
      user: req.session?.user,
      assetVersion: res.locals?.assetVersion || Date.now()
    });
  } catch (err) {
    console.error('Erro ao listar arquivados:', err);
    if (wantsJSON(req)) return res.status(500).json({ error: 'Erro ao listar arquivados' });
    res.status(500).send('Erro ao listar arquivados');
  }
};

exports.buscar = async (req, res) => {
  try {
    const arquivado = await Arquivado.findById(req.params.id);
    if (!arquivado) return res.status(404).send('Registro arquivado não encontrado');
    res.json(arquivado);
  } catch (err) {
    console.error('Erro ao buscar registro arquivado:', err);
    res.status(500).send('Erro ao buscar registro arquivado');
  }
};

exports.criar = async (req, res) => {
  try {
    const created = await Arquivado.create(req.body);
    if (wantsJSON(req)) return res.status(201).json(created);
    res.redirect('/admin/arquivados');
  } catch (err) {
    console.error('Erro ao criar registro arquivado:', err);
    if (wantsJSON(req)) return res.status(500).json({ error: 'Erro ao criar registro arquivado' });
    res.status(500).send('Erro ao criar registro arquivado');
  }
};

exports.deletar = async (req, res) => {
  try {
    await Arquivado.delete(req.params.id);
    if (wantsJSON(req)) return res.status(204).end();
    res.redirect('/admin/arquivados');
  } catch (err) {
    console.error('Erro ao deletar registro arquivado:', err);
    if (wantsJSON(req)) return res.status(500).json({ error: 'Erro ao deletar registro arquivado' });
    res.status(500).send('Erro ao deletar registro arquivado');
  }
};
