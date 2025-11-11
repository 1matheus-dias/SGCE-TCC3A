// public/js/estoque.js
const form = document.getElementById('stock-form');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');

const tbody = document.querySelector('#stock-table tbody');
const searchInput = document.getElementById('table-search');

// modal
const itemModal = document.getElementById('item-modal');
const closeItemDetailsBtn = document.getElementById('close-item-details');
const dItem = document.getElementById('detail-item');
const dQtd  = document.getElementById('detail-quantidade');
const dData = document.getElementById('detail-data');
const dTipo = document.getElementById('detail-tipoMovimentacao');
const dDesc = document.getElementById('detail-descricao');

// estado
let editingId = null;
let cacheList = [];

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'
  }[m]));
}
function brDate(dateStr) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr ?? '');
  return d.toLocaleDateString('pt-BR');
}
async function fetchJSON(url, opts) {
  const res = await fetch(url, opts);
  if (!res.ok) {
    const text = await res.text();
    try { const j = JSON.parse(text); throw new Error(j.error || text); }
    catch { throw new Error(text.replace(/<[^>]*>/g,'').slice(0,200) || `HTTP ${res.status}`); }
  }
  return res.status === 204 ? null : res.json();
}
const api = {
  list: () => fetchJSON('/admin/estoque', { headers:{ 'Accept':'application/json' } }),
  get:  id => fetchJSON(`/admin/estoque/${id}`, { headers:{ 'Accept':'application/json' } }),
  create: body => fetchJSON('/admin/estoque', {
    method:'POST', headers:{ 'Content-Type':'application/json','Accept':'application/json' }, body: JSON.stringify(body)
  }),
  update: (id, body) => fetchJSON(`/admin/estoque/${id}`, {
    method:'PUT', headers:{ 'Content-Type':'application/json','Accept':'application/json' }, body: JSON.stringify(body)
  }),
  del: id => fetchJSON(`/admin/estoque/${id}`, { method:'DELETE', headers:{ 'Accept':'application/json' } })
};

function render(list) {
  const q = (searchInput?.value || '').toLowerCase();
  const filtered = (list || []).filter(r => {
    if (!q) return true;
    return [r.item, r.tipoMovimentacao, r.descricao, String(r.quantidade), brDate(r.data)]
      .some(v => String(v ?? '').toLowerCase().includes(q));
  });

  const rows = filtered.map(r => `
    <tr data-id="${r.id}">
      <td>${escapeHtml(r.item)}</td>
      <td>${escapeHtml(r.quantidade)}</td>
      <td>${brDate(r.data)}</td>
      <td>${escapeHtml(r.tipoMovimentacao)}</td>
      <td>${escapeHtml(r.descricao || '')}</td>
      <td class="th-acoes">
        <div class="table-actions">
          <button class="table-btn table-btn--edit" data-id="${r.id}" title="Editar" aria-label="Editar">
            <i class="fas fa-edit" aria-hidden="true"></i>
          </button>
          <button class="table-btn table-btn--view" data-id="${r.id}" title="Ver detalhes" aria-label="Ver detalhes">
            <i class="fas fa-eye" aria-hidden="true"></i>
          </button>
          <button class="table-btn table-btn--del" data-id="${r.id}" title="Excluir" aria-label="Excluir">
            <i class="fas fa-trash-alt" aria-hidden="true"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  tbody.innerHTML = rows || `
    <tr><td colspan="6" style="text-align:center;padding:16px;color:#9CA3AF;">Nenhum item encontrado…</td></tr>
  `;

  wireRowEvents();
}

function wireRowEvents() {
  document.querySelectorAll('.table-btn--view').forEach(btn => {
    btn.onclick = async e => {
      e.stopPropagation();
      const s = await api.get(btn.dataset.id);
      openDetails(s);
    };
  });
  document.querySelectorAll('.table-btn--edit').forEach(btn => {
    btn.onclick = async e => {
      e.stopPropagation();
      const s = await api.get(btn.dataset.id);
      startEdit(btn.dataset.id, s);
    };
  });
  document.querySelectorAll('.table-btn--del').forEach(btn => {
    btn.onclick = async e => {
      e.stopPropagation();
      if (!confirm('Excluir este registro de estoque?')) return;
      await api.del(btn.dataset.id);
      if (editingId && String(editingId) === String(btn.dataset.id)) cancelEdit();
      await load();
      closeModal();
    };
  });
}

function openDetails(s) {
  if (!s) return;
  dItem.textContent = s.item || '—';
  dQtd.textContent  = s.quantidade ?? '—';
  dData.textContent = brDate(s.data || '');
  dTipo.textContent = s.tipoMovimentacao || '—';
  dDesc.textContent = s.descricao || '—';
  itemModal.style.display = 'flex';
}
function closeModal(){ itemModal.style.display = 'none'; }
closeItemDetailsBtn?.addEventListener('click', closeModal);
window.addEventListener('click', e => { if (e.target === itemModal) closeModal(); });

async function load() {
  cacheList = await api.list();
  render(cacheList);
}
searchInput?.addEventListener('input', () => render(cacheList));

form.addEventListener('submit', async e => {
  e.preventDefault();
  const body = {
    item: form.item.value,
    quantidade: Number.parseInt(form.quantidade.value, 10),
    data: (form.data.value || '').slice(0,10),
    tipoMovimentacao: form.tipoMovimentacao.value,
    descricao: (form.descricao.value || '').trim()
  };

  if (!body.item || !Number.isFinite(body.quantidade) || body.quantidade < 0 || !body.data || !body.tipoMovimentacao) {
    alert('Preencha os campos obrigatórios corretamente.');
    return;
  }

  if (editingId) {
    await api.update(editingId, body);
    cancelEdit();
  } else {
    await api.create(body);
    form.reset();
  }
  await load();
});

function startEdit(id, s) {
  editingId = id;
  form.item.value             = s?.item || '';
  form.quantidade.value       = s?.quantidade ?? 0;
  form.data.value             = (s?.data || '').slice(0,10);
  form.tipoMovimentacao.value = s?.tipoMovimentacao || '';
  form.descricao.value        = s?.descricao || '';

  submitBtn.innerHTML = '<i class="fas fa-save" aria-hidden="true"></i> Salvar alterações';
  cancelEditBtn.style.display = 'inline-block';
  cancelEditBtn.onclick = cancelEdit;
  form.scrollIntoView({ behavior:'smooth', block:'center' });
}

function cancelEdit() {
  editingId = null;
  form.reset();
  submitBtn.innerHTML = '<i class="fas fa-save" aria-hidden="true"></i> Cadastrar';
  cancelEditBtn.style.display = 'none';
}

load();
