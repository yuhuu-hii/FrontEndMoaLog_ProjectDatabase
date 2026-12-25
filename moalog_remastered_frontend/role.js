const ROLE_ROUTES = {
  admin: 'admin.html',
  coordinator: 'pfp_coordinator.html',
  freshgrad: 'pfp_freshgrad.html'
};

let isNavigating = false;

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getActiveUser() {
  const currentUser = readJSON('moalog_current_user', null);
  if (currentUser && currentUser.email) {
    return currentUser;
  }

  // Fallback jika pengguna datang dari sign up / setup_pfp yang hanya simpan moalog_email
  const savedEmail = String(localStorage.getItem('moalog_email') || '').trim().toLowerCase();
  if (savedEmail) {
    return {
      id: String(Date.now()).slice(-3),
      name: savedEmail.split('@')[0] || 'User',
      email: savedEmail,
      role: null
    };
  }

  return null;
}

function selectRole(chosenRole) {
  if (isNavigating) return;

  // chosenRole: 'admin' | 'coordinator' | 'freshgrad'
  const normalizedRole = ['admin', 'coordinator', 'freshgrad'].includes(chosenRole)
    ? chosenRole
    : 'freshgrad';

  const currentUser = getActiveUser();
  if (!currentUser || !currentUser.email) {
    window.location.href = 'signin.html';
    return;
  }

  isNavigating = true;

  const cleanEmail = String(currentUser.email).trim().toLowerCase();
  const updatedUser = {
    ...currentUser,
    name: currentUser.name || cleanEmail.split('@')[0] || 'User',
    email: cleanEmail,
    role: normalizedRole
  };

  localStorage.setItem('moalog_current_user', JSON.stringify(updatedUser));
  localStorage.setItem('moalog_email', cleanEmail);
  sessionStorage.setItem('moalog_role', normalizedRole);

  // Kemas kini / tambah ke senarai moalog_admin_users supaya keluar dalam jadual Admin
  const rawUsers = readJSON('moalog_admin_users', []);
  const users = Array.isArray(rawUsers) ? rawUsers : [];
  const idx = users.findIndex(
    (u) => u && typeof u.email === 'string' && u.email.trim().toLowerCase() === cleanEmail
  );

  if (idx >= 0) {
    users[idx] = { ...users[idx], ...updatedUser };
  } else {
    users.push(updatedUser);
  }
  localStorage.setItem('moalog_admin_users', JSON.stringify(users));

  if (normalizedRole === 'coordinator') {
    const coordProfile = readJSON('moalog_coordinator_profile', {});
    localStorage.setItem(
      'moalog_coordinator_profile',
      JSON.stringify({
        ...coordProfile,
        name: coordProfile.name || updatedUser.name || 'Project Coordinator',
        email: coordProfile.email || cleanEmail,
        position: coordProfile.position || 'Project Coordinator'
      })
    );
  }

  window.location.href = ROLE_ROUTES[normalizedRole];
}

document.addEventListener('DOMContentLoaded', () => {
  const roleCards = document.querySelectorAll('.role-card');

  roleCards.forEach((card) => {
    card.addEventListener('click', () => {
      roleCards.forEach((c) => c.setAttribute('aria-pressed', 'false'));
      card.setAttribute('aria-pressed', 'true');

      const id = (card.id || '').toLowerCase();
      const chosenRole =
        card.dataset.role ||
        (id.includes('admin')
          ? 'admin'
          : id.includes('coord')
            ? 'coordinator'
            : 'freshgrad');

      selectRole(chosenRole);
    });
  });
});
