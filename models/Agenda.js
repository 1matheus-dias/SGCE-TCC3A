// models/Agenda.js
const pool = require('../config/db');

const Agenda = {
  listarEventos: async () => {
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
      WHERE e.arquivado = FALSE
      ORDER BY e.dataEvento, e.horarioInicio
      `
    );
    return rows;
  },

  buscarEvento: async (id) => {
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
  }
};

module.exports = Agenda;
