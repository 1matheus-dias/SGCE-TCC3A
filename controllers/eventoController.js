// controllers/eventoController.js
const Evento = require('../models/Evento');
const Arquivado = require('../models/Arquivado'); // se você tiver o model; pode remover se não usar

function isTruthy(v) {
  return v === true || v === 'true' || v === 'on' || v === '1' || v === 1 || v === 'yes';
}

exports.listar = async (req, res) => {
  try {
    await Evento.purgePast();
    const eventos = await Evento.findAll(); // já com JOIN clientes
    res.render('admin/datas', { eventos });
  } catch (err) {
    console.error('Erro ao listar eventos:', err);
    res.status(500).send('Erro ao listar eventos');
  }
};

exports.buscar = async (req, res) => {
  try {
    const evento = await Evento.findById(req.params.id);
    if (!evento) return res.status(404).send('Evento não encontrado');
    res.json(evento);
  } catch (err) {
    console.error('Erro ao buscar evento:', err);
    res.status(500).send('Erro ao buscar evento');
  }
};

exports.criar = async (req, res) => {
  try {
    const { arquivar, arquivado, ...dados } = req.body;
    const wantArchive = isTruthy(arquivar) || isTruthy(arquivado);

    if (wantArchive && Arquivado?.create) {
      const descricao = `
Cliente: ${dados.cliente || 'N/A'}
Qtd Pessoas: ${dados.qtdPessoas || 'N/A'}
Serviços: ${dados.servicos || 'N/A'}
Preço: R$ ${dados.preco || '0,00'}
Forma Pagamento: ${dados.formaPagamento || 'N/A'}
Observação: ${dados.observacao || 'N/A'}
      `.trim();

      await Arquivado.create({
        nomeEvento: dados.nomeEvento || 'Sem título',
        dataArquivamento: new Date().toISOString().slice(0, 10),
        descricao
      });

      return res.redirect('/admin/arquivados');
    }

    await Evento.create(dados); // req.body pode ter cliente_id e/ou cliente
    res.redirect('/admin/datas');
  } catch (err) {
    console.error('Erro ao criar evento:', err);
    res.status(500).send('Erro ao criar evento');
  }
};

exports.atualizar = async (req, res) => {
  try {
    const { arquivar, arquivado, ...dados } = req.body;
    const wantArchive = isTruthy(arquivar) || isTruthy(arquivado);

    if (wantArchive && Arquivado?.create) {
      const evento = await Evento.findById(req.params.id);
      if (!evento) return res.status(404).send('Evento não encontrado');

      const combinado = { ...evento, ...dados };
      const descricao = `
Cliente: ${combinado.cliente || 'N/A'}
Qtd Pessoas: ${combinado.qtdPessoas || 'N/A'}
Serviços: ${combinado.servicos || 'N/A'}
Preço: R$ ${combinado.preco || '0,00'}
Forma Pagamento: ${combinado.formaPagamento || 'N/A'}
Observação: ${combinado.observacao || 'N/A'}
      `.trim();

      await Arquivado.create({
        nomeEvento: combinado.nomeEvento || 'Sem título',
        dataArquivamento: new Date().toISOString().slice(0, 10),
        descricao
      });

      await Evento.delete(req.params.id);
      return res.redirect('/admin/arquivados');
    }

    await Evento.update(req.params.id, dados);
    res.redirect('/admin/datas');
  } catch (err) {
    console.error('Erro ao atualizar evento:', err);
    res.status(500).send('Erro ao atualizar evento');
  }
};

exports.deletar = async (req, res) => {
  try {
    await Evento.delete(req.params.id);
    res.redirect('/admin/datas');
  } catch (err) {
    console.error('Erro ao deletar evento:', err);
    res.status(500).send('Erro ao deletar evento');
  }
};

exports.arquivar = async (req, res) => {
  try {
    const evento = await Evento.findById(req.params.id);
    if (!evento) return res.status(404).send('Evento não encontrado');

    const descricao = `
Cliente: ${evento.cliente}
Qtd Pessoas: ${evento.qtdPessoas}
Serviços: ${evento.servicos || 'N/A'}
Preço: R$ ${evento.preco}
Forma Pagamento: ${evento.formaPagamento || 'N/A'}
Observação: ${evento.observacao || 'N/A'}
    `.trim();

    if (Arquivado?.create) {
      await Arquivado.create({
        nomeEvento: evento.nomeEvento,
        dataArquivamento: new Date().toISOString().slice(0, 10),
        descricao
      });
    }

    await Evento.delete(req.params.id);
    res.redirect('/admin/arquivados');
  } catch (err) {
    console.error('Erro ao arquivar evento:', err);
    res.status(500).send('Erro ao arquivar evento');
  }
};
