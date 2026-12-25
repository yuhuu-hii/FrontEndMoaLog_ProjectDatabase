const SEED_PROJECTS = [
  {
    id: 'proj-1',
    title: 'PROJECT TEST DATABASE',
    coordinator: 'dhia',
    status: 'open',
    statusLabel: 'Open',
    skills: ['backend'],
    publishedAt: '2026-12-22T14:00:00Z'
  },
  {
    id: 'proj-2',
    title: 'MOALOG UI REVAMP',
    coordinator: 'Aiman',
    status: 'in-progress',
    statusLabel: 'In Progress',
    skills: ['ux-ui', 'frontend'],
    publishedAt: '2026-12-18T09:30:00Z'
  },
  {
    id: 'proj-3',
    title: 'CAMPUS RECRUITMENT PORTAL',
    coordinator: 'Farah',
    status: 'filled',
    statusLabel: 'Filled',
    skills: ['backend', 'pm'],
    publishedAt: '2026-12-01T11:00:00Z'
  }
];

function loadDiscoverProjects() {
  try {
    const raw = JSON.parse(localStorage.getItem('moalog_discover_projects') || 'null');
    if (Array.isArray(raw) && raw.length > 0) return raw;
  } catch (err) {
    // fallback ke data contoh
  }
  return SEED_PROJECTS;
}

function getStatusClass(status) {
  if (status === 'in-progress') return 'is-in-progress';
  if (status === 'filled') return 'is-filled';
  return '';
}

document.addEventListener('DOMContentLoaded', () => {
  const listEl = document.getElementById('discover-projects-list');
  const countEl = document.getElementById('projects-count');
  const filtersPanel = document.getElementById('filters-panel');
  const clearFiltersBtn = document.getElementById('clear-filters');
  const applyFiltersBtn = document.querySelector('.btn-apply-filters');
  const searchForm = document.getElementById('search-form');
  const searchInput = document.querySelector('.search-input');

  const allProjects = loadDiscoverProjects();

  function renderProjects() {
    if (!listEl) return;

    const selectedStatuses = Array.from(
      document.querySelectorAll('#filters-panel input[name="status"]:checked')
    ).map((cb) => cb.value);

    const selectedSkills = Array.from(
      document.querySelectorAll('#filters-panel input[name="skills"]:checked')
    ).map((cb) => cb.value);

    const keyword = (searchInput?.value || '').trim().toLowerCase();

    const filtered = allProjects
      .filter((proj) => {
        const matchStatus =
          selectedStatuses.length === 0 || selectedStatuses.includes(proj.status);
        const projSkills = Array.isArray(proj.skills) ? proj.skills : [];
        const matchSkill =
          selectedSkills.length === 0 ||
          selectedSkills.some((sk) => projSkills.includes(sk));
        const matchSearch =
          !keyword ||
          (proj.title || '').toLowerCase().includes(keyword) ||
          (proj.coordinator || '').toLowerCase().includes(keyword);
        return matchStatus && matchSkill && matchSearch;
      })
      // Paling recent publish di atas, paling lama di bawah
      .sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));

    if (countEl) {
      countEl.textContent = String(filtered.length);
    }

    listEl.innerHTML = '';

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'projects-empty-state';
      empty.textContent = 'No project match the filter or search.';
      listEl.appendChild(empty);
      return;
    }

    filtered.forEach((proj) => {
      const card = document.createElement('article');
      card.className = 'project-row-card';
      card.style.cursor = 'pointer';

      const info = document.createElement('div');
      info.className = 'project-row-info';

      const title = document.createElement('h2');
      title.className = 'project-row-title';
      title.textContent = proj.title || 'Untitled Project';

      const coordinator = document.createElement('p');
      coordinator.className = 'project-row-coordinator';
      coordinator.textContent = proj.coordinator || 'Coordinator';

      info.append(title, coordinator);

      const pill = document.createElement('span');
      pill.className = `project-status-pill ${getStatusClass(proj.status)}`.trim();
      pill.textContent = proj.statusLabel || proj.status || 'Open';

      card.addEventListener('click', () => {
        const projectId = proj.id || 'proj-1';
        localStorage.setItem('moalog_selected_project_id', projectId);
        window.location.href = `project-details.html?id=${encodeURIComponent(projectId)}`;
      });

      card.append(info, pill);
      listEl.appendChild(card);
    });
  }

  if (clearFiltersBtn && filtersPanel) {
    clearFiltersBtn.addEventListener('click', () => {
      filtersPanel.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
        cb.checked = false;
      });
      if (searchInput) searchInput.value = '';
      renderProjects();
    });
  }

  if (applyFiltersBtn) {
    applyFiltersBtn.addEventListener('click', renderProjects);
  }

  if (searchInput) {
    searchInput.addEventListener('input', renderProjects);
  }

  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      renderProjects();
    });
  }

  renderProjects();
});

const FRESHGRAD_SEED_PROJECTS = [
  {
    id: 'proj-1',
    title: 'PROJECT TEST DATABASE',
    category: 'Web Development for F&B',
    coordinator: 'Orked Mohd',
    status: 'Active',
    skills: ['MySQL', 'Backend', 'API']
  }
];

function getDiscoverProjects() {
  let coordProjects = [];
  try {
    const parsed = JSON.parse(localStorage.getItem('moalog_coordinator_projects') || 'null');
    if (Array.isArray(parsed)) coordProjects = parsed;
  } catch {
    coordProjects = [];
  }

  // Elak duplikasi ID jika projek sama wujud dalam seed
  const byId = new Map();
  [...coordProjects, ...FRESHGRAD_SEED_PROJECTS].forEach((p) => {
    if (p && p.id && !byId.has(p.id)) byId.set(p.id, p);
  });
  return Array.from(byId.values());
}

function createDiscoverCard(proj) {
  const link = document.createElement('a');
  link.className = 'discover-card-link';
  link.href = `freshgrad-project-details.html?id=${encodeURIComponent(proj.id)}`;

  link.addEventListener('click', () => {
    localStorage.setItem('moalog_selected_project_id', proj.id);
    // Opsyenal: simpan snapshot projek jika data datang dari sumber luar
    localStorage.setItem('moalog_selected_project_snapshot', JSON.stringify(proj));
  });

  // ... isi title, category, skills, status badge ...
  return link;
}
