// models/Fornecedor.js
const pool = require('../config/db');

class Fornecedor {
  static async findAll() {
    const [rows] = await pool.query(
      'SELECT id, nomeServico, empresa, numeroContato, DATE_FORMAT(dataServico, "%Y-%m-%d") AS dataServico, cnpj, observacoes FROM fornecedores ORDER BY id DESC'
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, nomeServico, empresa, numeroContato, DATE_FORMAT(dataServico, "%Y-%m-%d") AS dataServico, cnpj, observacoes FROM fornecedores WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async create(fornecedor) {
    const { nomeServico, empresa, numeroContato, dataServico, cnpj, observacoes } = fornecedor;
    const [result] = await pool.query(
      `INSERT INTO fornecedores 
       (nomeServico, empresa, numeroContato, dataServico, cnpj, observacoes) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nomeServico, empresa, numeroContato, dataServico, cnpj, observacoes || null]
    );
    return result.insertId;
  }

  static async update(id, fornecedor) {
    const { nomeServico, empresa, numeroContato, dataServico, cnpj, observacoes } = fornecedor;
    await pool.query(
      `UPDATE fornecedores 
         SET nomeServico=?, empresa=?, numeroContato=?, dataServico=?, cnpj=?, observacoes=? 
       WHERE id=?`,
      [nomeServico, empresa, numeroContato, dataServico, cnpj, observacoes || null, id]
    );
    return true;
  }

  static async delete(id) {
    await pool.query('DELETE FROM fornecedores WHERE id=?', [id]);
    return true;
  }
}

module.exports = Fornecedor;
