const pool = require('../config/db');

class Contrato {
  static async findAll() {
    const [rows] = await pool.query('SELECT * FROM contratos');
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query('SELECT * FROM contratos WHERE id = ?', [id]);
    return rows[0];
  }

  static async create(contrato) {
    const { tipoEvento, arquivo } = contrato;
    const [result] = await pool.query(
      'INSERT INTO contratos (tipoEvento, arquivo) VALUES (?, ?)',
      [tipoEvento, arquivo]
    );
    return result.insertId;
  }

  static async update(id, contrato) {
    const { tipoEvento, arquivo } = contrato;
    await pool.query(
      'UPDATE contratos SET tipoEvento=?, arquivo=? WHERE id=?',
      [tipoEvento, arquivo, id]
    );
  }

  static async delete(id) {
    await pool.query('DELETE FROM contratos WHERE id=?', [id]);
  }
}

module.exports = Contrato;
