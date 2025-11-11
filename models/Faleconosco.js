// models/Faleconosco.js
class Faleconosco {
  /**
   * Insere mensagem na tabela fale_conosco
   * @param {import('mysql2/promise').Pool} pool
   * @param {{nome:string,contato:string,email:string,assunto:string,mensagem:string}} dados
   */
  static async criarMensagem(pool, dados) {
    const { nome, contato, email, assunto, mensagem } = dados;
    const [result] = await pool.execute(
      `INSERT INTO fale_conosco (nome, contato, email, assunto, mensagem)
       VALUES (?, ?, ?, ?, ?)`,
      [nome, contato, email, assunto, mensagem]
    );
    return result.insertId;
  }
}

module.exports = Faleconosco;
