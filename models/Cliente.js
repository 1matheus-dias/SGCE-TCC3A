// models/Cliente.js
const pool = require('../config/db');

class Cliente {
  static async findAll() {
    const [rows] = await pool.query(
      'SELECT * FROM clientes ORDER BY id DESC'
    );
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM clientes WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  static async create(cliente) {
    const { nome, sexo, dataNascimento, numero, cpf } = cliente;
    const [result] = await pool.query(
      `
      INSERT INTO clientes (nome, sexo, dataNascimento, numero, cpf)
      VALUES (?, ?, ?, ?, ?)
      `,
      [nome, sexo, dataNascimento, numero, cpf]
    );
    return result.insertId;
  }

  static async update(id, cliente) {
    const { nome, sexo, dataNascimento, numero, cpf } = cliente;
    await pool.query(
      `
      UPDATE clientes
      SET nome = ?, sexo = ?, dataNascimento = ?, numero = ?, cpf = ?
      WHERE id = ?
      `,
      [nome, sexo, dataNascimento, numero, cpf, id]
    );
  }

  static async delete(id) {
    await pool.query(
      'DELETE FROM clientes WHERE id = ?',
      [id]
    );
  }
}

module.exports = Cliente;
