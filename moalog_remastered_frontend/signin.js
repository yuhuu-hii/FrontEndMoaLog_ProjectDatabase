function safeParseJSON(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || 'null');
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

// 1. Sign Up form -> simpan draf user ke moalog_current_user & moalog_admin_users
const form = document.querySelector('.auth-form');

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const pass = document.getElementById('password')?.value || '';
    const confirm = document.getElementById('confirm-password')?.value || '';

    if (pass !== confirm) {
      alert('Password dan Confirm Password tak sama.');
      return;
    }

    const email = (document.getElementById('email-address')?.value || '').trim().toLowerCase();
    if (!email) {
      alert('Sila masukkan email.');
      return;
    }

    const nameFromEmail = email.split('@')[0] || 'User';
    localStorage.setItem('moalog_email', email);

    const users = safeParseJSON('moalog_admin_users', []);
    const existingIndex = users.findIndex((u) => (u.email || '').toLowerCase() === email);

    const newUser = {
      id: existingIndex >= 0 ? users[existingIndex].id : String(Date.now()).slice(-3),
      name: existingIndex >= 0 ? users[existingIndex].name : nameFromEmail,
      email,
      role: existingIndex >= 0 ? users[existingIndex].role : null
    };

    if (existingIndex >= 0) {
      users[existingIndex] = { ...users[existingIndex], ...newUser };
    } else {
      users.push(newUser);
    }

    localStorage.setItem('moalog_admin_users', JSON.stringify(users));
    localStorage.setItem('moalog_current_user', JSON.stringify(newUser));

    window.location.href = 'setup_pfp.html';
  });
}

// 2. Sign In handler -> semak role & redirect
function handleSignIn(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) {
    window.location.href = 'signin.html';
    return;
  }

  const users = safeParseJSON('moalog_admin_users', []);
  const foundUser = users.find((u) => (u.email || '').toLowerCase() === cleanEmail);

  const sessionUser = foundUser
    ? { ...foundUser, email: cleanEmail }
    : {
        id: String(Date.now()).slice(-3),
        name: cleanEmail.split('@')[0] || 'User',
        email: cleanEmail,
        role: null // belum pilih role
      };

  localStorage.setItem('moalog_current_user', JSON.stringify(sessionUser));

  if (sessionUser.role === 'admin') {
    window.location.href = 'admin.html';
  } else if (sessionUser.role === 'coordinator') {
    window.location.href = 'pfp_coordinator.html';
  } else if (sessionUser.role === 'freshgrad') {
    window.location.href = 'dashboard_freshgrad.html';
  } else {
    window.location.href = 'role.html';
  }
}
