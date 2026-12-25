const SEED_RESOURCES = [
  { id: 'res-1', name: 'designer UI', type: 'Information technology', qty: 2 },
  { id: 'res-2', name: 'Backend Dev', type: 'Engineering', qty: 3 }
];

function getJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
  catch { return fallback; }
}

document.addEventListener('DOMContentLoaded', () => {
  const savedAvatar = localStorage.getItem('moalog_avatar');
  const navAvatar = document.getElementById('nav-avatar-box');
  if (savedAvatar && navAvatar) navAvatar.innerHTML = `<img src="${savedAvatar}" alt="Avatar" />`;

  let resources = getJSON('moalog_resources', SEED_RESOURCES);
  let assignments = getJSON('moalog_resource_assignments', []);
  const activeProjectId = localStorage.getItem('moalog_selected_project_id') || 'proj-1';

  const searchInput = document.getElementById('resource-search');
  const availTbody = document.getElementById('available-tbody');
  const assignTbody = document.getElementById('assignments-tbody');
  const selectRes = document.getElementById('select-resource');

  function saveAll() {
    localStorage.setItem('moalog_resources', JSON.stringify(resources));
    localStorage.setItem('moalog_resource_assignments', JSON.stringify(assignments));
  }

  function render() {
    const q = (searchInput.value || '').trim().toLowerCase();
    const filtered = resources.filter((r) => !q || r.name.toLowerCase().includes(q) || r.type.toLowerCase().includes(q));

    availTbody.innerHTML = filtered.map((r) => `
      <tr>
        <td>${r.name}</td>
        <td>${r.type}</td>
        <td>${r.qty}</td>
      </tr>
    `).join('') || '<tr><td colspan="3">Tiada resource.</td></tr>';

    selectRes.innerHTML = resources.map((r) => `
      <option value="${r.id}" ${r.qty <= 0 ? 'disabled' : ''}>${r.name} (${r.qty} avail)</option>
    `).join('');

    assignTbody.innerHTML = assignments.map((a) => `
      <tr>
        <td>${a.resourceName}</td>
        <td>${a.task}</td>
        <td>${a.qty}</td>
        <td><button type="button" class="btn-release" data-id="${a.id}">Release</button></td>
      </tr>
    `).join('') || '<tr><td colspan="4">Tiada tugasan aktif.</td></tr>';

    assignTbody.querySelectorAll('.btn-release').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const target = assignments.find((a) => a.id === id);
        if (!target) return;
        const res = resources.find((r) => r.id === target.resourceId);
        if (res) res.qty += target.qty;
        assignments = assignments.filter((a) => a.id !== id);
        saveAll();
        render();
      });
    });
  }

  document.getElementById('allocation-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = resources.find((r) => r.id === selectRes.value);
    const task = document.getElementById('input-task').value.trim() || 'General Project';
    const qty = Number(document.getElementById('input-qty').value || 1);
    if (!res || qty < 1 || res.qty < qty) return;

    res.qty -= qty;
    assignments.unshift({
      id: `asg-${Date.now()}`,
      projectId: activeProjectId,
      resourceId: res.id,
      resourceName: res.name,
      task,
      qty
    });
    saveAll();
    render();
  });

  const dialog = document.getElementById('add-resource-dialog');
  document.getElementById('btn-add-resource')?.addEventListener('click', () => dialog?.showModal());
  document.getElementById('cancel-res-btn')?.addEventListener('click', () => dialog?.close());

  document.getElementById('add-resource-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('res-name').value.trim();
    const type = document.getElementById('res-type').value.trim();
    const qty = Number(document.getElementById('res-qty').value || 1);
    if (!name || !type || qty < 1) return;

    resources.push({ id: `res-${Date.now()}`, name, type, qty });
    saveAll();
    render();
    dialog?.close();
  });

  searchInput.addEventListener('input', render);
  render();
});
