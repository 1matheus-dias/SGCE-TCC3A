// controllers/agendaController.js
const Agenda = require('../models/Agenda');
const Evento = require('../models/Evento');
const Arquivado = require('../models/Arquivado');
const pool   = require('../config/db'); // para buscar os clientes

function wantsJSON(req) {
  return (req.get('Accept') || '').includes('application/json') || req.xhr;
}

function isTruthy(v) {
  return v === true || v === 'true' || v === 'on' || v === '1' || v === 1 || v === 'yes';
}

function montarDescricao(base) {
  return `
Cliente: ${base.cliente || base.clienteNome || 'N/A'}
Qtd Pessoas: ${base.qtdPessoas || 0}
Serviços: ${base.servicos || 'N/A'}
Preço: R$ ${base.preco || '0,00'}
Forma Pagamento: ${base.formaPagamento || 'N/A'}
Observação: ${base.observacao || 'N/A'}
  `.trim();
}

async function getClienteNomeById(id) {
  if (!id) return null;
  const [rows] = await pool.query('SELECT nome FROM clientes WHERE id = ?', [id]);
  return rows?.[0]?.nome || null;
}

exports.listarEventos = async (req, res) => {
  try {
    await Evento.purgePast();

    // eventos já com JOIN trazendo o nome do cliente
    const eventos = await Agenda.listarEventos();

    // lista de clientes (id + nome) para o <select>
    const [clientes] = await pool.query(
      'SELECT id, nome FROM clientes ORDER BY nome'
      // Se sua coluna não for 'nome', use alias: SELECT id, razao_social AS nome ...
    );

    if (wantsJSON(req)) return res.json({ eventos, clientes });

    // importante: passar a sessão para o header
    res.render('admin/agenda', { eventos, clientes, user: req.session.user });
  } catch (err) {
    console.error('Erro ao listar agenda:', err);
    if (wantsJSON(req)) return res.status(500).json({ error: 'Erro ao listar agenda' });
    res.status(500).send('Erro ao listar agenda');
  }
};

exports.buscarEvento = async (req, res) => {
  try {
    const evento = await Agenda.buscarEvento(req.params.id);
    if (!evento) return res.status(404).send('Evento não encontrado');
    res.json(evento);
  } catch (err) {
    console.error('Erro ao buscar evento:', err);
    res.status(500).send('Erro ao buscar evento');
  }
};

exports.criarEvento = async (req, res) => {
  try {
    const { arquivado, ...dados } = req.body;

    // se veio marcado, salva direto na tabela Arquivados
    if (isTruthy(arquivado) && Arquivado?.create) {
      const clienteNome = await getClienteNomeById(dados.cliente_id);
      const descricao = montarDescricao({ ...dados, cliente: clienteNome });

      const arq = await Arquivado.create({
        nomeEvento: dados.nomeEvento || 'Sem título',
        dataArquivamento: new Date().toISOString().slice(0, 10),
        descricao
      });

      // front da agenda espera JSON; devolvemos um “evento” marcado como arquivado
      return res.status(201).json({
        id: arq?.id, // ajuste se seu model não devolver id
        ...dados,
        cliente: clienteNome || '',
        arquivado: true
      });
    }

    // criação normal na tabela de eventos
    const saved = await Evento.createAndReturn(dados);
    res.status(201).json(saved);
  } catch (err) {
    console.error('Erro ao criar evento:', err);
    res.status(500).send('Erro ao criar evento');
  }
};

exports.atualizarEvento = async (req, res) => {
  try {
    const { arquivado, ...dados } = req.body;
    const id = req.params.id;

    // se marcar arquivar ao editar, move para Arquivados
    if (isTruthy(arquivado) && Arquivado?.create) {
      // tenta pegar com join (nome do cliente)
      const atual = await Agenda.buscarEvento(id) || await Evento.findById(id);
      if (!atual) return res.status(404).send('Evento não encontrado');

      const clienteNome =
        atual.cliente ||
        (await getClienteNomeById(dados.cliente_id || atual.cliente_id));

      const combinado = { ...atual, ...dados, cliente: clienteNome };
      const descricao = montarDescricao(combinado);

      await Arquivado.create({
        nomeEvento: combinado.nomeEvento || 'Sem título',
        dataArquivamento: new Date().toISOString().slice(0, 10),
        descricao
      });

      await Evento.delete(id);

      // o front só verifica res.ok; manter simples
      return res.status(200).json({ ok: true, id, arquivado: true });
    }

    // atualização normal
    const ok = await Evento.update(id, dados);
    if (!ok) return res.status(404).send('Evento não encontrado');
    res.json({ ok: true, id });
  } catch (err) {
    console.error('Erro ao atualizar evento:', err);
    res.status(500).send('Erro ao atualizar evento');
  }
};

exports.excluirEvento = async (req, res) => {
  try {
    const ok = await Evento.delete(req.params.id);
    if (!ok) return res.status(404).send('Evento não encontrado');
    res.json({ ok: true, id: req.params.id });
  } catch (err) {
    console.error('Erro ao excluir evento:', err);
    res.status(500).send('Erro ao excluir evento');
  }
};

exports.listarEventosJSON = async (req, res) => {
  try {
    await Evento.purgePast();
    const eventos = await Agenda.listarEventos();
    res.json(eventos);
  } catch (err) {
    console.error('Erro ao listar agenda (json):', err);
    res.status(500).json({ error: 'Erro ao listar agenda' });
  }
};
