// DEBUG ONLY: sekat redirect automatik ke signin masa testing
  const __origAssign = window.location.assign.bind(window.location);
  const __origReplace = window.location.replace.bind(window.location);
  window.location.assign = (url) => {
    if (String(url).includes('signin')) {
      console.warn('Blocked redirect to:', url);
      return;
    }
    __origAssign(url);
  };
  window.location.replace = (url) => {
    if (String(url).includes('signin')) {
      console.warn('Blocked replace to:', url);
      return;
    }
    __origReplace(url);
  };
  
const SEED_APPLICATIONS = [
  { id: 'app-1', name: 'Jacob Baker', skill: 'UI', projectId: '01', status: 'pending' },
  { id: 'app-2', name: 'dhia', skill: 'General', projectId: '02', status: 'accepted' },
  { id: 'app-3', name: 'dhia', skill: 'General', projectId: '87', status: 'pending' },
  { id: 'app-4', name: 'Nurul Aina', skill: 'MySQL', projectId: '45', status: 'accepted' },
  { id: 'app-5', name: 'Faris Hakim', skill: 'React.js', projectId: '01', status: 'rejected' },
  { id: 'app-6', name: 'Siti Sarah', skill: 'Laravel', projectId: '01', status: 'pending' }
];

const STATUS_TEXT = {
  pending: 'Pending',
  accepted: 'Accepted',
  rejected: 'Rejected'
};

function loadApplications() {
  try {
    const raw = JSON.parse(localStorage.getItem('moalog_applications') || 'null');
    if (Array.isArray(raw) && raw.length > 0) {
      return raw.map((item, idx) => ({
        id: item.id || `app-${idx + 1}`,
        name: item.name || item.applicantName || 'FreshGrad',
        skill: item.skill || item.position || 'General',
        projectId: String(item.projectId || 'proj-1').replace(/^proj-/i, ''),
        status: (item.status || 'pending').toLowerCase()
      }));
    }
  } catch (err) {
    // fallback ke seed
  }
  localStorage.setItem('moalog_applications', JSON.stringify(SEED_APPLICATIONS));
  return [...SEED_APPLICATIONS];
}

function saveApplications(list) {
  localStorage.setItem('moalog_applications', JSON.stringify(list));
}

document.addEventListener('DOMContentLoaded', () => {
  const savedAvatar = localStorage.getItem('moalog_avatar');
  const navAvatar = document.getElementById('nav-avatar-box');
  if (savedAvatar && navAvatar) {
    navAvatar.innerHTML = `<img src="${savedAvatar}" alt="Coordinator Avatar" />`;
  }

  let applications = loadApplications();

  const tbody = document.getElementById('applications-tbody');
  const searchInput = document.getElementById('review-search');
  const statusFilter = document.getElementById('filter-status');
  const sortSelect = document.getElementById('sort-by');
  const exportBtn = document.getElementById('btn-export-report');

  function updateSummary() {
    const total = applications.length;
    const accepted = applications.filter((a) => a.status === 'accepted').length;
    const rejected = applications.filter((a) => a.status === 'rejected').length;

    document.getElementById('count-applicants').textContent = String(total);
    document.getElementById('count-accepted').textContent = String(accepted);
    document.getElementById('count-rejected').textContent = String(rejected);
  }

  function getFilteredAndSorted() {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const st = statusFilter?.value || 'all';
    const sortBy = sortSelect?.value || 'bil';

    const filtered = applications.filter((app) => {
      const matchStatus = st === 'all' || app.status === st;
      const matchQuery =
        !q ||
        app.name.toLowerCase().includes(q) ||
        app.skill.toLowerCase().includes(q) ||
        app.projectId.toLowerCase().includes(q) ||
        (STATUS_TEXT[app.status] || '').toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });

    const sorted = [...filtered];
    if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'project') {
      sorted.sort((a, b) => a.projectId.localeCompare(b.projectId));
    } else if (sortBy === 'status') {
      sorted.sort((a, b) => a.status.localeCompare(b.status));
    }
    return sorted;
  }

  function setApplicationStatus(id, nextStatus) {
    applications = applications.map((app) =>
      app.id === id ? { ...app, status: nextStatus } : app
    );
    saveApplications(applications);
    renderTable();
  }

  function renderTable() {
    updateSummary();
    if (!tbody) return;

    const rows = getFilteredAndSorted();
    tbody.innerHTML = '';

    if (rows.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 6;
      td.textContent = 'Tiada permohonan sepadan dengan carian atau tapisan.';
      td.style.textAlign = 'center';
      td.style.color = '#6e6778';
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    rows.forEach((app, index) => {
      const tr = document.createElement('tr');

      const tdBil = document.createElement('td');
      tdBil.textContent = String(index + 1);

      const tdName = document.createElement('td');
      tdName.textContent = app.name;
      tdName.style.fontWeight = '600';

      const tdSkill = document.createElement('td');
      tdSkill.textContent = app.skill;

      const tdProj = document.createElement('td');
      tdProj.textContent = app.projectId;

      const tdStatus = document.createElement('td');
      const badge = document.createElement('span');
      const normalized = ['accepted', 'rejected', 'pending'].includes(app.status)
        ? app.status
        : 'pending';
      badge.className = `status-badge is-${normalized}`;
      badge.textContent = STATUS_TEXT[normalized];
      tdStatus.appendChild(badge);

      const tdAction = document.createElement('td');
      tdAction.className = 'col-action';

      const group = document.createElement('div');
      group.className = 'action-group';

      const approveBtn = document.createElement('button');
      approveBtn.type = 'button';
      approveBtn.className = 'btn-approve';
      approveBtn.textContent = 'Approve';
      approveBtn.disabled = normalized === 'accepted';
      approveBtn.addEventListener('click', () => setApplicationStatus(app.id, 'accepted'));

      const rejectBtn = document.createElement('button');
      rejectBtn.type = 'button';
      rejectBtn.className = 'btn-reject';
      rejectBtn.textContent = 'Reject';
      rejectBtn.disabled = normalized === 'rejected';
      rejectBtn.addEventListener('click', () => setApplicationStatus(app.id, 'rejected'));

      group.append(approveBtn, rejectBtn);
      tdAction.appendChild(group);

      tr.append(tdBil, tdName, tdSkill, tdProj, tdStatus, tdAction);
      tbody.appendChild(tr);
    });
  }

  exportBtn?.addEventListener('click', () => {
    const rows = getFilteredAndSorted();
    const header = ['Bil', 'Name', 'Skill', 'Project ID', 'Status'];
    const csvLines = [
      header.join(','),
      ...rows.map((r, i) =>
        [i + 1, r.name, r.skill, r.projectId, STATUS_TEXT[r.status] || r.status]
          .map((val) => `"${String(val).replace(/"/g, '""')}"`)
          .join(',')
      )
    ];

    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'moalog-application-review.csv';
    link.click();
    URL.revokeObjectURL(url);
  });

  searchInput?.addEventListener('input', renderTable);
  statusFilter?.addEventListener('change', renderTable);
  sortSelect?.addEventListener('change', renderTable);

  renderTable();
});

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem('moalog_current_user') || 'null');
  } catch {
    return null;
  }
}

function normalizeRole(role) {
  const r = String(role || '').trim().toLowerCase();
  if (r === 'project coordinator' || r === 'coordinator') return 'coordinator';
  if (r === 'administrator' || r === 'admin') return 'admin';
  if (r === 'fresh graduate' || r === 'freshgrad') return 'freshgrad';
  return '';
}

function guardPage(allowedRoles = ['coordinator', 'admin']) {
  // Opsyenal: bypass sementara masa debug (buang sebelum siap)
  const params = new URLSearchParams(window.location.search);
  if (params.get('debug') === '1') return true;

  const user = getCurrentUser();
  const role = normalizeRole(user?.role);

  if (!user || !role) {
    window.location.replace('signin.html');
    return false;
  }

  if (!allowedRoles.includes(role)) {
    window.location.replace(role === 'freshgrad' ? 'dashboard.html' : 'role-selection.html');
    return false;
  }

  return true;
}
