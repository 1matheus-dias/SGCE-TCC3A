// models/Evento.js
const pool = require('../config/db');

const Evento = {
  /**
   * Opcional: marque como arquivados os eventos com data passada (se quiser).
   * Mantenho como no-op por padrão.
   */
  purgePast: async () => {
    // Exemplo (habilite se fizer sentido p/ seu caso):
    // await pool.query(`
    //   UPDATE eventos
    //   SET arquivado = TRUE
    //   WHERE dataEvento < CURDATE() AND arquivado = FALSE
    // `);
    return true;
  },

  /** Lista todos os eventos com o nome do cliente resolvido por JOIN (ou fallback do campo texto). */
  findAll: async () => {
    const [rows] = await pool.query(
      `
      SELECT
        e.id,
        e.cliente_id,
        COALESCE(c.nome, e.cliente) AS cliente,
        e.qtdPessoas,
        e.nomeEvento,
        e.dataEvento,
        e.horarioInicio,
        e.horarioFim,
        e.servicos,
        e.preco,
        e.formaPagamento,
        e.observacao,
        e.arquivado
      FROM eventos e
      LEFT JOIN clientes c ON c.id = e.cliente_id
      ORDER BY e.dataEvento, e.horarioInicio
      `
    );
    return rows;
  },

  /** Busca um evento por ID. */
  findById: async (id) => {
    const [rows] = await pool.query(
      `
      SELECT
        e.id,
        e.cliente_id,
        COALESCE(c.nome, e.cliente) AS cliente,
        e.qtdPessoas,
        e.nomeEvento,
        e.dataEvento,
        e.horarioInicio,
        e.horarioFim,
        e.servicos,
        e.preco,
        e.formaPagamento,
        e.observacao,
        e.arquivado
      FROM eventos e
      LEFT JOIN clientes c ON c.id = e.cliente_id
      WHERE e.id = ?
      `,
      [id]
    );
    return rows[0];
  },

  /** Lista eventos por cliente_id (para /admin/clientes/:id/eventos). */
  findByClienteId: async (clienteId) => {
    const [rows] = await pool.query(
      `
      SELECT
        e.id,
        e.cliente_id,
        COALESCE(c.nome, e.cliente) AS cliente,
        e.qtdPessoas,
        e.nomeEvento,
        e.dataEvento,
        e.horarioInicio,
        e.horarioFim,
        e.servicos,
        e.preco,
        e.formaPagamento,
        e.observacao,
        e.arquivado
      FROM eventos e
      LEFT JOIN clientes c ON c.id = e.cliente_id
      WHERE e.cliente_id = ?
      ORDER BY e.dataEvento DESC, e.horarioInicio ASC
      `,
      [clienteId]
    );
    return rows;
  },

  /** Cria um evento. Use cliente_id (preferível). Campo 'cliente' é fallback textual. */
  create: async (data) => {
    const {
      cliente_id,           // preferível
      cliente,              // fallback textual opcional
      qtdPessoas,
      nomeEvento,
      dataEvento,
      horarioInicio,
      horarioFim,
      servicos,
      preco,
      formaPagamento,
      observacao,
      arquivado
    } = data;

    const [res] = await pool.query(
      `
      INSERT INTO eventos
        (cliente_id, cliente, qtdPessoas, nomeEvento, dataEvento, horarioInicio, horarioFim,
         servicos, preco, formaPagamento, observacao, arquivado)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        cliente_id || null,
        cliente || null,
        qtdPessoas,
        nomeEvento,
        dataEvento,
        horarioInicio,
        horarioFim,
        servicos || null,
        preco,
        formaPagamento || null,
        observacao || null,
        !!arquivado
      ]
    );
    return res.insertId;
  },

  /** Cria e retorna o registro normalizado (com JOIN). */
  createAndReturn: async (data) => {
    const id = await Evento.create(data);
    return await Evento.findById(id);
  },

  /** Atualiza um evento por ID. */
  update: async (id, data) => {
    const current = await Evento.findById(id);
    if (!current) return false;

    const {
      cliente_id    = current.cliente_id,
      cliente       = current.cliente, // fallback (texto)
      qtdPessoas    = current.qtdPessoas,
      nomeEvento    = current.nomeEvento,
      dataEvento    = current.dataEvento,
      horarioInicio = current.horarioInicio,
      horarioFim    = current.horarioFim,
      servicos      = current.servicos,
      preco         = current.preco,
      formaPagamento= current.formaPagamento,
      observacao    = current.observacao,
      arquivado     = current.arquivado
    } = data;

    const [res] = await pool.query(
      `
      UPDATE eventos
      SET
        cliente_id     = ?,
        cliente        = ?,
        qtdPessoas     = ?,
        nomeEvento     = ?,
        dataEvento     = ?,
        horarioInicio  = ?,
        horarioFim     = ?,
        servicos       = ?,
        preco          = ?,
        formaPagamento = ?,
        observacao     = ?,
        arquivado      = ?
      WHERE id = ?
      `,
      [
        cliente_id || null,
        cliente || null,
        qtdPessoas,
        nomeEvento,
        dataEvento,
        horarioInicio,
        horarioFim,
        servicos || null,
        preco,
        formaPagamento || null,
        observacao || null,
        !!arquivado,
        id
      ]
    );
    return res.affectedRows > 0;
  },

  /** Exclui um evento. */
  delete: async (id) => {
    const [res] = await pool.query(`DELETE FROM eventos WHERE id = ?`, [id]);
    return res.affectedRows > 0;
  }
};

module.exports = Evento;
