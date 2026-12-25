const SEED_USERS = [
  { id: '001', name: 'orked mohd', email: 'orked@gmak', role: 'freshgrad' },
  { id: '002', name: 'dr. ahmad', email: 'ahmad@gm', role: 'coordinator' },
  { id: '003', name: 'admin', email: 'admin@moalag', role: 'admin' },
  { id: '004', name: 'miawaug', email: 'miawaug@gamil.com', role: 'admin' },
  { id: '005', name: 'dhia', email: 'dhiamsrh11@gmail.com', role: 'freshgrad' },
  { id: '006', name: 'aliah amirah', email: 'aliaamirajais@gmail.com', role: 'coordinator' }
];

const ROLE_LABELS = {
  admin: 'Administrator',
  coordinator: 'Coordinator',
  freshgrad: 'FreshGrad'
};

function loadUsers() {
  try {
    const raw = JSON.parse(localStorage.getItem('moalog_admin_users') || 'null');
    if (Array.isArray(raw) && raw.length > 0) return raw;
  } catch (err) {
    // fallback ke seed data
  }
  localStorage.setItem('moalog_admin_users', JSON.stringify(SEED_USERS));
  return [...SEED_USERS];
}

function saveUsers(users) {
  localStorage.setItem('moalog_admin_users', JSON.stringify(users));
}

document.addEventListener('DOMContentLoaded', () => {
  const savedAvatar = localStorage.getItem('moalog_avatar');
  const navAvatar = document.getElementById('nav-avatar-box');
  if (savedAvatar && navAvatar) {
    navAvatar.innerHTML = `<img src="${savedAvatar}" alt="Admin Menu" />`;
  }

  let users = loadUsers();
  let activeRoleFilter = 'all';
  let editingUserId = null;

  const tbody = document.getElementById('users-tbody');
  const searchInput = document.getElementById('user-search-input');
  const filterButtons = document.querySelectorAll('#role-filter-pills .filter-pill');
  const totalUsersEl = document.getElementById('kpi-total-users');

  const dialog = document.getElementById('edit-role-dialog');
  const editForm = document.getElementById('edit-role-form');
  const dialogUserInfo = document.getElementById('dialog-user-info');
  const roleSelect = document.getElementById('role-select');
  const cancelBtn = document.getElementById('btn-cancel-role');

  function openEditModal(user) {
    editingUserId = user.id;
    if (dialogUserInfo) {
      dialogUserInfo.textContent = `${user.name} (${user.email}) — ID #${user.id}`;
    }
    if (roleSelect) {
      roleSelect.value = user.role;
    }
    if (dialog && typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      const nextRole = prompt(
        'Enter new role (admin, coordinator, freshgrad):',
        user.role
      );
      if (nextRole && ROLE_LABELS[nextRole]) {
        updateUserRole(user.id, nextRole);
      }
    }
  }

  function updateUserRole(userId, newRole) {
    users = users.map((u) => (u.id === userId ? { ...u, role: newRole } : u));
    saveUsers(users);
    renderUsers();
  }

  function renderUsers() {
    if (totalUsersEl) {
      totalUsersEl.textContent = String(users.length);
    }

    if (!tbody) return;
    const query = (searchInput?.value || '').trim().toLowerCase();

    const filtered = users.filter((u) => {
      const matchesRole = activeRoleFilter === 'all' || u.role === activeRoleFilter;
      const matchesQuery =
        !query ||
        u.id.toLowerCase().includes(query) ||
        u.name.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        (ROLE_LABELS[u.role] || '').toLowerCase().includes(query);
      return matchesRole && matchesQuery;
    });

    tbody.innerHTML = '';

    if (filtered.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5;
      td.textContent = 'Tiada pengguna sepadan dengan tapisan atau carian.';
      td.style.textAlign = 'center';
      td.style.color = '#6e6778';
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    filtered.forEach((user) => {
      const tr = document.createElement('tr');

      const tdId = document.createElement('td');
      tdId.textContent = user.id;

      const tdName = document.createElement('td');
      tdName.textContent = user.name;
      tdName.style.fontWeight = '600';

      const tdEmail = document.createElement('td');
      tdEmail.textContent = user.email;

      const tdRole = document.createElement('td');
      const pill = document.createElement('span');
      pill.className = `role-pill is-${user.role}`;
      pill.textContent = ROLE_LABELS[user.role] || user.role;
      tdRole.appendChild(pill);

      const tdAction = document.createElement('td');
      tdAction.className = 'col-action';
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-edit-role';
      editBtn.textContent = 'Edit Role';
      editBtn.addEventListener('click', () => openEditModal(user));
      tdAction.appendChild(editBtn);

      tr.append(tdId, tdName, tdEmail, tdRole, tdAction);
      tbody.appendChild(tr);
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeRoleFilter = btn.dataset.role || 'all';
      renderUsers();
    });
  });

  searchInput?.addEventListener('input', renderUsers);
  cancelBtn?.addEventListener('click', () => dialog?.close());

  editForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!editingUserId || !roleSelect) return;
    updateUserRole(editingUserId, roleSelect.value);
    editingUserId = null;
    dialog?.close();
  });

  renderUsers();

    const currentUser = JSON.parse(localStorage.getItem('moalog_current_user') || 'null');
    if (!currentUser || currentUser.role !== 'admin') {
      alert('Akses terhad kepada Administrator sahaja.');
      window.location.href = 'signin.html';
      return;
    }
});
