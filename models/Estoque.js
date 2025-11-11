const pool = require('../config/db');

class Estoque {
  static async findAll() {
    const [rows] = await pool.query(
      'SELECT id, item, quantidade, data, tipoMovimentacao, descricao FROM estoque ORDER BY data DESC, id DESC'
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query('SELECT * FROM estoque WHERE id = ?', [id]);
    return rows[0];
  }

  static async create(estoque) {
    const { item, quantidade, data, tipoMovimentacao, descricao } = estoque;
    const [result] = await pool.query(
      'INSERT INTO estoque (item, quantidade, data, tipoMovimentacao, descricao) VALUES (?, ?, ?, ?, ?)',
      [item, quantidade, data, tipoMovimentacao, descricao || null]
    );
    return result.insertId;
  }

  static async update(id, estoque) {
    const { item, quantidade, data, tipoMovimentacao, descricao } = estoque;
    await pool.query(
      'UPDATE estoque SET item=?, quantidade=?, data=?, tipoMovimentacao=?, descricao=? WHERE id=?',
      [item, quantidade, data, tipoMovimentacao, descricao || null, id]
    );
  }

  static async delete(id) {
    await pool.query('DELETE FROM estoque WHERE id=?', [id]);
  }
}

module.exports = Estoque;
