const UL = document.getElementById('galeriaAdmin');
const msg = document.getElementById('msg');
const form = document.getElementById('uploadForm');
const input = document.getElementById('fotoInput');
const btnReload = document.getElementById('recarregar');

// modal
const gModal     = document.getElementById('galeria-modal');
const gImg       = document.getElementById('gmodal-img');
const gName      = document.getElementById('gmodal-name');
const gOpenLink  = document.getElementById('gmodal-open');
const gCloseBtn  = gModal.querySelector('.gmodal-close');

function openModal(url, nome){
  gImg.src = url;
  gImg.alt = nome || '';
  gName.textContent = nome || '';
  gOpenLink.href = url;
  gModal.classList.add('is-open');
  gModal.setAttribute('aria-hidden', 'false');
}
function closeModal(){
  gModal.classList.remove('is-open');
  gModal.setAttribute('aria-hidden', 'true');
  // libera memória quando fechar
  gImg.removeAttribute('src');
  gImg.alt = '';
}

gCloseBtn.addEventListener('click', closeModal);
gModal.addEventListener('click', (e)=>{ if (e.target === gModal) closeModal(); });
document.addEventListener('keydown', (e)=>{ if (e.key === 'Escape') closeModal(); });

function setMsg(t, ok = true){
  msg.textContent = t || '';
  msg.style.color = ok ? '#111' : '#b91c1c';
  if (t) setTimeout(() => (msg.textContent = ''), 3000);
}

async function fetchJSON(url, opts){
  const r = await fetch(url, opts);
  let d = null; try { d = await r.json(); } catch {}
  if (!r.ok || !d?.ok) throw new Error(d?.erro || `Falha ${r.status}`);
  return d;
}

function renderLista(fotos){
  UL.innerHTML = '';
  if (!fotos?.length){
    UL.innerHTML = '<li style="padding:16px;border:1px dashed #e5e7eb;border-radius:12px;text-align:center">Nenhuma foto.</li>';
    return;
  }
  fotos.forEach(f => {
    const li = document.createElement('li');
    li.innerHTML = `
      <img src="${f.url}" alt="${f.arquivo}" width="310" height="220" loading="lazy"/>
      <div class="file-badge" title="${f.arquivo}">${f.arquivo}</div>
      <div class="card-actions">
        <button class="btn danger btn-del" data-arquivo="${f.arquivo}" title="Excluir">&#128465;</button>
        <button class="btn sec btn-open"  data-url="${f.url}" data-nome="${f.arquivo}" title="Abrir">&#128269;</button>
      </div>
    `;
    UL.appendChild(li);
  });

  // abrir no modal
  UL.querySelectorAll('.btn-open').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const url = e.currentTarget.getAttribute('data-url');
      const nome = e.currentTarget.getAttribute('data-nome');
      if (url) openModal(url, nome);
    });
  });

  // excluir
  UL.querySelectorAll('.btn-del').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const arquivo = e.currentTarget.getAttribute('data-arquivo');
      if (!arquivo) return;
      if (!confirm(`Excluir "${arquivo}"?`)) return;
      try {
        await fetchJSON(`/admin/galeria/delete/${encodeURIComponent(arquivo)}`, { method: 'DELETE' });
        setMsg('Foto excluída.');
        carregar();
      } catch (err) {
        setMsg(err.message, false);
      }
    });
  });
}

async function carregar(){
  try {
    const d = await fetchJSON('/admin/galeria/list');
    renderLista(d.fotos);
  } catch (err) {
    setMsg(err.message, false);
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!input.files.length) return setMsg('Selecione um arquivo.', false);
  const fd = new FormData(); fd.append('foto', input.files[0]);
  try {
    setMsg('Enviando...');
    const d = await fetchJSON('/admin/galeria/upload', { method: 'POST', body: fd });
    setMsg(`Upload concluído: ${d.arquivo}`);
    input.value = '';
    carregar();
  } catch (err) {
    setMsg(err.message, false);
  }
});

btnReload.addEventListener('click', carregar);
carregar();
