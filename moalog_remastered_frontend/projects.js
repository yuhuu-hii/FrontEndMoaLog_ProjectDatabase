const SEED_MY_PROJECTS = [
  {
    id: 'p1',
    title: 'MOALOG UI REVAMP',
    description: 'Redesign Fresh Graduate profile & portfolio flow',
    coordinator: 'Aiman',
    status: 'active',
    statusLabel: 'Active',
    accepted: true,
    updatedAt: '2026-12-22T10:00:00Z'
  },
  {
    id: 'p2',
    title: 'CAMPUS EVENT TRACKER',
    description: 'Mobile-friendly attendance and dashboard system',
    coordinator: 'Farah',
    status: 'in-progress',
    statusLabel: 'In Progress',
    accepted: true,
    updatedAt: '2026-12-15T14:30:00Z'
  },
  {
    id: 'p3',
    title: 'INVENTORY AUTOMATION',
    description: 'Automated stock alert and reporting tool',
    coordinator: 'Hakim',
    status: 'completed',
    statusLabel: 'Completed',
    accepted: true,
    updatedAt: '2026-12-02T09:00:00Z'
  },
  {
    id: 'p4',
    title: 'PROJECT TEST DATABASE',
    description: 'Web Development for F&B',
    coordinator: 'dhia',
    status: 'active',
    statusLabel: 'Active',
    accepted: false, // takkan keluar sebab belum accepted
    updatedAt: '2026-12-23T01:00:00Z'
  }
];

const ALLOWED_STATUSES = ['active', 'in-progress', 'completed'];

function loadMyProjects() {
  try {
    const raw = JSON.parse(localStorage.getItem('moalog_my_projects') || 'null');
    if (Array.isArray(raw) && raw.length > 0) return raw;
  } catch (err) {
    // fallback ke seed data
  }
  return SEED_MY_PROJECTS;
}

function getStatusPillClass(status) {
  if (status === 'in-progress') return 'is-in-progress';
  if (status === 'completed') return 'is-completed';
  return 'is-active';
}

document.addEventListener('DOMContentLoaded', () => {
  const savedAvatar = localStorage.getItem('moalog_avatar');
  const navAvatar = document.getElementById('nav-avatar-box');
  if (savedAvatar && navAvatar) {
    navAvatar.innerHTML = `<img src="${savedAvatar}" alt="User Menu" />`;
  }

  const gridEl = document.getElementById('my-projects-grid');
  const filterButtons = document.querySelectorAll('#status-filter-pills .filter-pill');

  // Hanya projek yang accepted & berstatus Active / In Progress / Completed
  const acceptedProjects = loadMyProjects().filter((proj) => {
    const isAccepted = proj.accepted === true || proj.acceptedByFreshGrad === true;
    return isAccepted && ALLOWED_STATUSES.includes(proj.status);
  });

  function renderProjects(statusFilter = 'all') {
    if (!gridEl) return;

    const filtered = acceptedProjects
      .filter((proj) => statusFilter === 'all' || proj.status === statusFilter)
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.publishedAt || 0) -
          new Date(a.updatedAt || a.publishedAt || 0)
      );

    gridEl.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'projects-empty';
      empty.textContent = 'Tiada projek yang diterima dengan status ini buat masa sekarang.';
      gridEl.appendChild(empty);
      return;
    }

    filtered.forEach((proj) => {
      const card = document.createElement('article');
      card.className = 'my-project-card';

      const pill = document.createElement('span');
      pill.className = `status-pill ${getStatusPillClass(proj.status)}`;
      pill.textContent = proj.statusLabel || proj.status;

      const title = document.createElement('h2');
      title.className = 'my-project-title';
      title.textContent = proj.title || 'Untitled Project';

      const desc = document.createElement('p');
      desc.className = 'my-project-desc';
      desc.textContent = proj.description || '';

      const meta = document.createElement('p');
      meta.className = 'my-project-meta';
      meta.textContent = `Coordinator: ${proj.coordinator || '-'}`;

      card.append(pill, title, desc, meta);
      gridEl.appendChild(card);
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderProjects(btn.dataset.status || 'all');
    });
  });

  renderProjects('all');
});

localStorage.setItem('moalog_selected_project_id', proj.id);
window.location.href = `project-workspace.html?id=${encodeURIComponent(proj.id)}`;
