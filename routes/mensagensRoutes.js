const express = require('express');
const router = express.Router();

// Lista
router.get('/', async (req, res) => {
  const pool = req.app.locals.db;
  const [rows] = await pool.query(
    'SELECT id, nome, contato, email, assunto, mensagem, lida, criado_em FROM fale_conosco ORDER BY criado_em DESC'
  );
  res.render('admin/mensagens', { mensagens: rows });
});

// Alternar status (lida <-> não lida)
router.post('/:id/toggle', async (req, res) => {
  const pool = req.app.locals.db;
  const { id } = req.params;
  await pool.query('UPDATE fale_conosco SET lida = NOT lida WHERE id = ?', [id]);
  res.redirect('back');
});

// Excluir
router.post('/:id/delete', async (req, res) => {
  const pool = req.app.locals.db;
  const { id } = req.params;
  await pool.query('DELETE FROM fale_conosco WHERE id = ?', [id]);
  res.redirect('back');
});

module.exports = router;
