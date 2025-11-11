(function () {
  function init(){
    const header   = document.getElementById('inicial');
    if (!header) return;

    /* ===== Hambúrguer ===== */
    const navToggle = document.getElementById('nav-toggle');
    const burger    = header.querySelector("label[for='nav-toggle']");
    if (navToggle && burger) {
      const sync = () => burger.setAttribute('aria-expanded', navToggle.checked ? 'true' : 'false');
      navToggle.addEventListener('change', sync); sync();
    }

    /* ===== Modal do header (isolado) ===== */
    const defaultModal = header.querySelector('#hm-modal');

    function lockScroll() {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    }
    function unlockScroll() {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    function openModal(selectorOrEl){
      const modal = typeof selectorOrEl === 'string'
        ? document.querySelector(selectorOrEl) : (selectorOrEl || defaultModal);
      if (!modal) return;
      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
      lockScroll();
    }
    function closeModal(selectorOrEl){
      const modal = typeof selectorOrEl === 'string'
        ? document.querySelector(selectorOrEl) : (selectorOrEl || defaultModal);
      if (!modal) return;
      modal.setAttribute('aria-hidden', 'true');
      modal.hidden = true;
      unlockScroll();
    }

    // Avatar abre o modal
    const trigger  = header.querySelector('.user-trigger');
    if (trigger) {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(defaultModal);
      });
    }

    // Delegação: data-hm-open / data-hm-close
    header.addEventListener('click', (e) => {
      const openBtn = e.target.closest('[data-hm-open]');
      if (openBtn) {
        e.preventDefault();
        openModal(openBtn.getAttribute('data-hm-open') || defaultModal);
        return;
      }
      const closeBtn = e.target.closest('[data-hm-close]');
      if (closeBtn) {
        e.preventDefault();
        const modal = closeBtn.closest('.hm-modal') || defaultModal;
        closeModal(modal);
      }
    });

    // Fechar no backdrop/fora
    defaultModal?.addEventListener('click', (e) => {
      if (e.target.classList.contains('hm-modal__backdrop') || e.target === defaultModal) {
        closeModal(defaultModal);
      }
    });

    // ESC fecha
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && defaultModal && defaultModal.hidden === false) {
        closeModal(defaultModal);
      }
    });

    // ===== Upload de foto via AJAX (sem sair da página) =====
    const form   = document.getElementById('formPhoto');
    const input  = document.getElementById('inputFotoPerfil');
    const fileNm = document.getElementById('hm-file-name');

    function showToast(msg){
      const host = defaultModal || header;
      let toast = host.querySelector('.hm-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.className = 'hm-toast';
        host.appendChild(toast);
      }
      toast.textContent = msg;
      toast.classList.add('is-visible');
      setTimeout(() => toast.classList.remove('is-visible'), 1600);
    }

    if (form && input) {
      // Mostra o nome do arquivo escolhido
      input.addEventListener('change', () => {
        const name = input.files && input.files[0] ? input.files[0].name : 'Nenhum arquivo escolhido';
        if (fileNm) fileNm.textContent = name;
      });

      // Faz upload automático após escolher o arquivo
      input.addEventListener('change', async () => {
        const file = input.files && input.files[0];
        if (!file) return;

        const fd = new FormData(form);
        try {
          const res  = await fetch(form.action, {
            method: 'POST',
            body: fd,
            headers: { 'X-Requested-With': 'XMLHttpRequest' }
          });
          if (!res.ok) throw new Error('upload failed');
          const data = await res.json();

          if (data && data.ok && data.url) {
            const bust = data.url + (data.url.includes('?') ? '&' : '?') + 't=' + Date.now();

            // atualiza avatar do header
            const headerImg = header.querySelector('.user-trigger img.usuario');
            if (headerImg) headerImg.src = bust;

            // atualiza avatar mostrado no modal (se existir)
            const modalImg  = header.querySelector('.hm-profile__avatar img');
            if (modalImg)  modalImg.src  = bust;

            showToast('Foto atualizada!');
          } else {
            // fallback em caso de resposta inesperada
            form.submit();
          }
        } catch (err) {
          // fallback se o fetch falhar por algum motivo
          form.submit();
        }
      });
    }

    // Helpers opcionais
    window.hmOpenHeaderModal  = () => openModal(defaultModal);
    window.hmCloseHeaderModal = () => closeModal(defaultModal);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
