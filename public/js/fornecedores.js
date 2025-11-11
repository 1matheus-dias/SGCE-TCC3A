// public/js/fornecedores.js
const form = document.getElementById('supplier-form');
const submitBtn = form.querySelector('button[type="submit"]');
const tbody = document.querySelector('#suppliers-table tbody');
const searchInput = document.getElementById('table-search');

let editingId = null;

// Modal
const supplierModal = document.getElementById('supplier-modal');
const closeSupplierDetailsBtn = document.getElementById('close-supplier-details');

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
}
function formatBRDate(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d)) return String(dateStr ?? '');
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
  list: () => fetchJSON('/admin/fornecedores', { headers: { 'Accept':'application/json' } }),
  get:  id => fetchJSON(`/admin/fornecedores/${id}`, { headers: { 'Accept':'application/json' } }),
  create: body => fetchJSON('/admin/fornecedores', {
    method:'POST',
    headers:{ 'Content-Type':'application/json','Accept':'application/json' },
    body: JSON.stringify(body)
  }),
  update: (id, body) => fetchJSON(`/admin/fornecedores/${id}`, {
    method:'PUT',
    headers:{ 'Content-Type':'application/json','Accept':'application/json' },
    body: JSON.stringify(body)
  }),
  del: id => fetchJSON(`/admin/fornecedores/${id}`, {
    method:'DELETE',
    headers:{ 'Accept':'application/json' }
  })
};

function renderTable(list) {
  const q = (searchInput?.value || '').toLowerCase();
  const rows = (list || [])
    .filter(s =>
      !q || [s.nomeServico, s.empresa, s.cnpj, s.numeroContato, s.observacoes]
        .some(v => String(v ?? '').toLowerCase().includes(q))
    )
    .map(s => `
      <tr data-id="${s.id}">
        <td>${escapeHtml(s.nomeServico)}</td>
        <td>${escapeHtml(s.empresa)}</td>
        <td>${escapeHtml(s.cnpj)}</td>
        <td>${escapeHtml(s.numeroContato)}</td>
        <td>${formatBRDate(s.dataServico)}</td>
        <td>${escapeHtml(s.observacoes || '')}</td>
        <td class="th-acoes">
          <div class="table-actions">
            <button class="table-btn table-btn--edit" data-id="${s.id}" title="Editar">
              <i class="fas fa-edit"></i>
            </button>
            <button class="table-btn table-btn--view" data-id="${s.id}" title="Ver detalhes">
              <i class="fas fa-eye"></i>
            </button>
            <button class="table-btn table-btn--del" data-id="${s.id}" title="Excluir">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  tbody.innerHTML = rows || '';
  attachRowEvents();
}

function attachRowEvents() {
  document.querySelectorAll('.table-btn--view').forEach(btn => {
    btn.onclick = async e => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const s = await api.get(id);
      openDetails(s);
    };
  });
  document.querySelectorAll('.table-btn--edit').forEach(btn => {
    btn.onclick = async e => {
      e.stopPropagation();
      const id = btn.dataset.id;
      const s = await api.get(id);
      startEdit(id, s);
    };
  });
  document.querySelectorAll('.table-btn--del').forEach(btn => {
    btn.onclick = async e => {
      e.stopPropagation();
      const id = btn.dataset.id;
      if (!confirm('Tem certeza que deseja excluir este fornecedor?')) return;
      await api.del(id);
      await load(); // recarrega tabela
      closeModal();
      if (editingId && String(editingId) === String(id)) cancelEdit();
    };
  });
}

function openDetails(s) {
  if (!s) return;
  supplierModal.classList.add('is-open');
  document.getElementById('detail-nomeServico').textContent = s.nomeServico || '—';
  document.getElementById('detail-empresa').textContent = s.empresa || '—';
  document.getElementById('detail-cnpj').textContent = s.cnpj || '—';
  document.getElementById('detail-numeroContato').textContent = s.numeroContato || '—';
  document.getElementById('detail-dataServico').textContent = formatBRDate(s.dataServico || '');
  document.getElementById('detail-observacoes').textContent = s.observacoes || '—';
}
function closeModal(){ supplierModal.classList.remove('is-open'); }
closeSupplierDetailsBtn?.addEventListener('click', closeModal);
window.addEventListener('click', e => { if (e.target === supplierModal) closeModal(); });

async function load() {
  const list = await api.list();
  renderTable(list);
}
searchInput?.addEventListener('input', load);

form.addEventListener('submit', async e => {
  e.preventDefault();

  const body = {
    nomeServico: form.nomeServico.value.trim(),
    empresa: form.empresa.value.trim(),
    numeroContato: form.numeroContato.value.trim(),
    dataServico: form.dataServico.value.trim(),
    cnpj: form.cnpj.value.trim(),
    observacoes: form.observacoes.value.trim()
  };
  if (!body.nomeServico || !body.empresa || !body.numeroContato || !body.dataServico || !body.cnpj) {
    alert('Por favor, preencha todos os campos obrigatórios corretamente.');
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
  form.nomeServico.value   = s?.nomeServico || '';
  form.empresa.value       = s?.empresa || '';
  form.numeroContato.value = s?.numeroContato || '';
  form.dataServico.value   = (s?.dataServico || '').slice(0,10);
  form.cnpj.value          = s?.cnpj || '';
  form.observacoes.value   = s?.observacoes || '';

  submitBtn.innerHTML = '<i class="fas fa-save" aria-hidden="true"></i> Salvar alterações';

  let cancelBtn = document.getElementById('cancel-supplier-edit');
  if (!cancelBtn) {
    cancelBtn = document.createElement('button');
    cancelBtn.id = 'cancel-supplier-edit';
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn';
    cancelBtn.style.marginLeft = '8px';
    cancelBtn.textContent = 'Cancelar edição';
    cancelBtn.onclick = cancelEdit;
    form.querySelector('.form-actions').appendChild(cancelBtn);
  }

  form.scrollIntoView({ behavior:'smooth', block:'center' });
}

function cancelEdit() {
  editingId = null;
  form.reset();
  submitBtn.innerHTML = '<i class="fas fa-save" aria-hidden="true"></i> Cadastrar';
  document.getElementById('cancel-supplier-edit')?.remove();
}

/* ===== Máscaras usadas no HTML ===== */
window.formatCNPJInput = function(input){
  let v = input.value.replace(/\D/g,'');
  if (v.length > 14) v = v.slice(0,14);
  if (v.length > 12)      input.value = `${v.slice(0,2)}.${v.slice(2,5)}.${v.slice(5,8)}/${v.slice(8,12)}-${v.slice(12)}`;
  else if (v.length > 8)  input.value = `${v.slice(0,2)}.${v.slice(2,5)}.${v.slice(5,8)}/${v.slice(8)}`;
  else if (v.length > 5)  input.value = `${v.slice(0,2)}.${v.slice(2,5)}.${v.slice(5)}`;
  else if (v.length > 2)  input.value = `${v.slice(0,2)}.${v.slice(2)}`;
  else                    input.value = v;
};
window.formatPhone = function(input){
  let v = input.value.replace(/\D/g,'');
  if (v.length > 11) v = v.slice(0,11);
  if (v.length > 6)      input.value = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
  else if (v.length > 2) input.value = `(${v.slice(0,2)}) ${v.slice(2)}`;
  else if (v.length > 0) input.value = `(${v}`;
};

load();
