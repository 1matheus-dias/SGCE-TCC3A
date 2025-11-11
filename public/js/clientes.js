// public/js/clientes.js
const form = document.getElementById('client-form');
const submitBtn = document.getElementById('submit-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');

const tbody = document.querySelector('#clients-table tbody');
const searchInput = document.getElementById('table-search');

// modal
const clientModal = document.getElementById('client-modal');
const closeClientDetailsBtn = document.getElementById('close-client-details');
const detailNome = document.getElementById('detail-nome');
const detailSexo = document.getElementById('detail-sexo');
const detailDataNasc = document.getElementById('detail-dataNascimento');
const detailNumero = document.getElementById('detail-numero');
const detailCpf = document.getElementById('detail-cpf');
const clientEventsList = document.getElementById('client-events-list');

// estado de edição
let editingId = null;

/* ===== helpers ===== */
function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, m =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])
  );
}
function formatBRDate(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString('pt-BR');
}
async function fetchJSON(url, opts = {}) {
  const res = await fetch(url, opts);
  if (!res.ok) {
    const t = await res.text();
    throw new Error(t || `HTTP ${res.status}`);
  }
  return res.status === 204 ? null : res.json();
}

/* ===== API ===== */
function fetchClientes() {
  return fetchJSON('/admin/clientes', { headers: { 'Accept': 'application/json' } });
}

/* ===== render ===== */
function renderTabela(clientes) {
  const q = (searchInput.value || '').toLowerCase();
  const rows = (clientes || [])
    .filter(c =>
      !q || [c.nome, c.sexo, c.numero, c.cpf].some(f => String(f || '').toLowerCase().includes(q))
    )
    .map(c => `
      <tr data-id="${c.id}" class="row-cliente">
        <td>${escapeHtml(c.nome)}</td>
        <td>${escapeHtml(c.sexo)}</td>
        <td>${formatBRDate(c.dataNascimento)}</td>
        <td>${escapeHtml(c.numero)}</td>
        <td>${escapeHtml(c.cpf)}</td>
        <td class="th-acoes">
          <button class="table-btn table-btn--edit" data-id="${c.id}" title="Editar">
            <i class="fas fa-edit"></i>
          </button>
          <button class="table-btn table-btn--view" data-id="${c.id}" title="Ver detalhes">
            <i class="fas fa-eye"></i>
          </button>
          <button class="table-btn table-btn--del" data-id="${c.id}" title="Excluir">
            <i class="fas fa-trash-alt"></i>
          </button>
        </td>
      </tr>
    `).join('');
  tbody.innerHTML = rows || '';
  attachTableEvents();
}

function attachTableEvents() {
  document.querySelectorAll('.table-btn--edit').forEach(btn => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      await startEdit(id);
    };
  });

  document.querySelectorAll('.table-btn--view').forEach(btn => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      await openClientDetails(id);
    };
  });

  document.querySelectorAll('.table-btn--del').forEach(btn => {
    btn.onclick = async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      if (!confirm('Excluir este cliente?')) return;
      const res = await fetch(`/admin/clientes/${id}`, {
        method: 'DELETE',
        headers: { 'Accept': 'application/json' }
      });
      if (!res.ok) {
        const t = await res.text();
        alert('Falha ao excluir: ' + t);
        return;
      }
      await load();
      closeModal();
      if (editingId && String(editingId) === String(id)) cancelEdit();
    };
  });
}

/* ===== ciclo ===== */
async function load() {
  try {
    const data = await fetchClientes();
    renderTabela(data);
  } catch (e) {
    alert(e.message);
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const body = {
    nome: form.nome.value.trim(),
    sexo: form.sexo.value,
    dataNascimento: form.dataNascimento.value,
    numero: form.numero.value.trim(),
    cpf: form.cpf.value.trim()
  };

  if (!body.nome || !body.sexo || !body.dataNascimento || !body.numero || !body.cpf) {
    alert('Por favor, preencha todos os campos.');
    return;
  }

  if (editingId) {
    const res = await fetch(`/admin/clientes/${editingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const t = await res.text();
      alert('Falha ao salvar alterações: ' + t);
      return;
    }
    cancelEdit();
    await load();
  } else {
    const res = await fetch('/admin/clientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const t = await res.text();
      alert('Falha ao cadastrar: ' + t);
      return;
    }
    form.reset();
    await load();
  }
});

/* ===== edição ===== */
async function startEdit(id) {
  try {
    const cliente = await fetchJSON(`/admin/clientes/${id}`, { headers: { 'Accept': 'application/json' } });
    editingId = id;

    form.nome.value = cliente.nome || '';
    form.sexo.value = cliente.sexo || '';
    form.dataNascimento.value = (cliente.dataNascimento || '').slice(0, 10);
    form.numero.value = cliente.numero || '';
    form.cpf.value = cliente.cpf || '';

    submitBtn.innerHTML = '<i class="fas fa-save" aria-hidden="true"></i> Salvar alterações';
    cancelEditBtn.style.display = 'inline-block';
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch (err) {
    alert('Não foi possível carregar o cliente para edição.');
    console.error(err);
  }
}

function cancelEdit() {
  editingId = null;
  form.reset();
  submitBtn.innerHTML = '<i class="fas fa-save" aria-hidden="true"></i> Cadastrar';
  cancelEditBtn.style.display = 'none';
}
cancelEditBtn.addEventListener('click', cancelEdit);

/* ===== modal de detalhes ===== */
async function openClientDetails(id) {
  try {
    const [cliente, eventos] = await Promise.all([
      fetchJSON(`/admin/clientes/${id}`, { headers: { 'Accept': 'application/json' } }),
      fetchJSON(`/admin/clientes/${id}/eventos`, { headers: { 'Accept': 'application/json' } })
    ]);

    detailNome.textContent = cliente.nome || '—';
    detailSexo.textContent = cliente.sexo || '—';
    detailDataNasc.textContent = formatBRDate(cliente.dataNascimento || '');
    detailNumero.textContent = cliente.numero || '—';
    detailCpf.textContent = cliente.cpf || '—';

    if (Array.isArray(eventos) && eventos.length) {
      clientEventsList.innerHTML = eventos.map(ev => `
        <li>
          <strong>${escapeHtml(ev.nomeEvento || '(Sem título)')}</strong>
          — ${formatBRDate(ev.dataEvento)} ${ev.horarioInicio ? '· ' + ev.horarioInicio : ''}
          ${ev.preco != null ? ' · R$ ' + String(ev.preco) : ''}
        </li>
      `).join('');
    } else {
      clientEventsList.innerHTML = '<li>Nenhum evento cadastrado.</li>';
    }

    openModal();
  } catch (err) {
    console.error(err);
    alert('Não foi possível carregar os detalhes do cliente.');
  }
}

/* ===== modal helpers ===== */
function openModal() { clientModal.classList.add('is-open'); }
function closeModal() { clientModal.classList.remove('is-open'); }

closeClientDetailsBtn?.addEventListener('click', closeModal);
window.addEventListener('click', (e) => { if (e.target === clientModal) closeModal(); });

/* start */
searchInput.addEventListener('input', load);
load();
