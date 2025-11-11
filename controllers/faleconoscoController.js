// controllers/faleconoscoController.js
const Faleconosco = require('../models/Faleconosco');

exports.exibirFormulario = (req, res) => {
  const { sent, error } = req.query;
  res.render('usuarios/faleconosco', {
    sent: !!sent,
    error: error ? 'Não foi possível enviar sua mensagem. Tente novamente.' : null
  });
};

exports.enviarMensagem = async (req, res) => {
  try {
    const pool = req.app.locals.db;
    if (!pool) {
      console.error('Pool do MySQL indisponível.');
      return res.redirect('/faleconosco?error=1');
    }

    console.log('BODY recebido em /faleconosco:', req.body);

    let { nome, contato, email, assunto, mensagem } = req.body;
    nome = String(nome || '').trim();
    contato = String(contato || '').trim();
    email = String(email || '').trim();
    assunto = String(assunto || '').trim();
    mensagem = String(mensagem || '').trim();

    if (!nome || !contato || !email || !assunto || !mensagem) {
      return res.status(400).render('usuarios/faleconosco', {
        sent: false,
        error: 'Preencha todos os campos.'
      });
    }

    const id = await Faleconosco.criarMensagem(pool, { nome, contato, email, assunto, mensagem });
    console.log('Mensagem salva com id:', id);

    // 303 evita reenvio ao atualizar
    return res.redirect(303, '/faleconosco?sent=1');
  } catch (err) {
    console.error('Erro ao enviar mensagem:', err);
    return res.redirect('/faleconosco?error=1');
  }
};
