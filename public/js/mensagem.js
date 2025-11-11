// public/js/mensagem.js
document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form.dados');
    if (!form) return;
  
    const nomeEl     = form.querySelector('input[name="nome"]');
    const contatoEl  = form.querySelector('input[name="contato"]');
    const emailEl    = form.querySelector('input[name="email"]');
    const assuntoEl  = form.querySelector('input[name="assunto"]');
    const mensagemEl = form.querySelector('textarea[name="mensagem"]');
    const btn        = form.querySelector('.botao');
  
    // --- máscara de telefone enquanto digita ---
    function formatarContato(e) {
      let v = (e.target.value || '').replace(/\D/g, '');
      if (v.length > 11) v = v.slice(0, 11);
      if (v.length > 6) {
        // (xx) xxxxx-xxxx
        e.target.value = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
      } else if (v.length > 2) {
        // (xx) xxxxx
        e.target.value = `(${v.slice(0,2)}) ${v.slice(2)}`;
      } else if (v.length > 0) {
        e.target.value = `(${v}`;
      } else {
        e.target.value = '';
      }
    }
  
    if (contatoEl) {
      contatoEl.addEventListener('input', formatarContato);
    }
  
    // --- validações simples ---
    function isEmailOk(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
  
    function isContatoOk(valor) {
      // aceita (xx) xxxxx-xxxx ou (xx) xxxx-xxxx; valida pelos dígitos (10 ou 11)
      const digits = (valor || '').replace(/\D/g, '');
      return digits.length === 10 || digits.length === 11;
    }
  
    // --- submit nativo com bloqueio só se inválido ---
    form.addEventListener('submit', (e) => {
      const nome     = (nomeEl?.value || '').trim();
      const contato  = (contatoEl?.value || '').trim();
      const email    = (emailEl?.value || '').trim();
      const assunto  = (assuntoEl?.value || '').trim();
      const mensagem = (mensagemEl?.value || '').trim();
  
      if (!nome || !contato || !email || !assunto || !mensagem) {
        e.preventDefault();
        alert('Por favor, preencha todos os campos.');
        return;
      }
  
      if (!isContatoOk(contato)) {
        e.preventDefault();
        alert('Por favor, insira um número de contato válido. Ex: (48) 98818-1622');
        return;
      }
  
      if (!isEmailOk(email)) {
        e.preventDefault();
        alert('Por favor, insira um e-mail válido.');
        return;
      }
  
      // válido: deixa o navegador enviar normalmente
      if (btn) {
        btn.disabled = true;
        // botão pode ser <input type="submit"> ou <button>
        if ('value' in btn) btn.value = 'Enviando...';
        else btn.textContent = 'Enviando...';
        // reativa por segurança após alguns segundos, caso algo impeça o redirect
        setTimeout(() => {
          btn.disabled = false;
          if ('value' in btn) btn.value = 'Enviar';
          else btn.textContent = 'Enviar';
        }, 8000);
      }
    });
  });
  