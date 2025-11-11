const pool = require('../config/db');

class Arquivado {
  static async findAll() {
    const [rows] = await pool.query('SELECT * FROM arquivados');
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query('SELECT * FROM arquivados WHERE id = ?', [id]);
    return rows[0];
  }

  static async create(arquivado) {
    const { nomeEvento, dataArquivamento, descricao } = arquivado;
    const [result] = await pool.query(
      'INSERT INTO arquivados (nomeEvento, dataArquivamento, descricao) VALUES (?, ?, ?)',
      [nomeEvento, dataArquivamento, descricao]
    );
    return result.insertId;
  }

  static async delete(id) {
    await pool.query('DELETE FROM arquivados WHERE id=?', [id]);
  }
}

module.exports = Arquivado;
