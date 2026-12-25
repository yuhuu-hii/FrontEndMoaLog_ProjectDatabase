const SEED_PROJECTS = [
  {
    id: 'proj-1',
    title: 'PROJECT TEST DATABASE',
    category: 'Web Development for F&B',
    coordinator: 'Orked Mohd',
    date: '22/12/26',
    publishedAt: '2026-12-22T14:00:00Z',
    status: 'Active',
    skills: ['MySQL', 'Backend', 'API']
  },
  {
    id: 'proj-2',
    title: 'MOALOG UI REVAMP',
    category: 'Design System & Frontend',
    coordinator: 'Orked Mohd',
    date: '18/12/26',
    publishedAt: '2026-12-18T09:30:00Z',
    status: 'Open',
    skills: ['Figma', 'HTML/CSS', 'JS']
  },
  {
    id: 'proj-3',
    title: 'CAMPUS PORTAL',
    category: 'Student Coordination App',
    coordinator: 'Orked Mohd',
    date: '01/12/26',
    publishedAt: '2026-12-01T11:00:00Z',
    status: 'In Progress',
    skills: ['React', 'Node', 'QA']
  }
];

function getJSON(key, fallback) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null');
    return raw ?? fallback;
  } catch {
    return fallback;
  }
}

function formatShortDate(date = new Date()) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yy = String(date.getFullYear()).slice(-2);
  return `${dd}/${mm}/${yy}`;
}

document.addEventListener('DOMContentLoaded', () => {
  const savedAvatar = localStorage.getItem('moalog_avatar');
  const navAvatar = document.getElementById('nav-avatar-box');
  if (savedAvatar && navAvatar) {
    navAvatar.innerHTML = `<img src="${savedAvatar}" alt="Coordinator Avatar" />`;
  }

  const profile = getJSON('moalog_coordinator_profile', {});
  const coordinatorName = profile.name || 'Orked Mohd';

  let projects = getJSON('moalog_coordinator_projects', SEED_PROJECTS);
  if (!Array.isArray(projects) || projects.length === 0) {
    projects = [...SEED_PROJECTS];
  }

  const listEl = document.getElementById('all-projects-list');
  const dialog = document.getElementById('project-dialog');
  const form = document.getElementById('project-form');
  const titleInput = document.getElementById('input-title');
  const categoryInput = document.getElementById('input-category');
  const statusInput = document.getElementById('input-status');
  const skillsInput = document.getElementById('input-skills');

  function saveProjects() {
    localStorage.setItem('moalog_coordinator_projects', JSON.stringify(projects));
  }

  function renderProjects() {
    if (!listEl) return;
    listEl.innerHTML = '';

    const statusLabel = normalizeProjectStatus(proj.status);
    const statusSlug = statusLabel.toLowerCase();

    const badge = document.createElement('span');
    badge.className = `project-status is-${statusSlug}`;
    badge.textContent = statusLabel;

    const ALLOWED_STATUSES = ['Active', 'Open', 'Completed'];

    function normalizeProjectStatus(status) {
      const clean = String(status || '').trim().toLowerCase();
      if (clean === 'open') return 'Open';
      if (clean === 'completed' || clean === 'done') return 'Completed';
      return 'Active';
    }


    projects.forEach((proj) => {
      const link = document.createElement('a');
      link.className = 'project-row-link';
      link.href = `project-details.html?id=${encodeURIComponent(proj.id)}`;
      link.addEventListener('click', () => {
        localStorage.setItem('moalog_selected_project_id', proj.id);
      });

      const main = document.createElement('div');
      main.className = 'project-row-main';

      const h2 = document.createElement('h2');
      h2.className = 'project-title';
      h2.textContent = proj.title;

      const cat = document.createElement('p');
      cat.className = 'project-category';
      cat.textContent = proj.category || 'Project Coordination';

      const skillsWrap = document.createElement('div');
      skillsWrap.className = 'project-skills';
      (proj.skills || []).forEach((sk) => {
        const tag = document.createElement('span');
        tag.className = 'skill-pill';
        tag.textContent = sk;
        skillsWrap.appendChild(tag);
      });

      main.append(h2, cat, skillsWrap);

      const meta = document.createElement('div');
      meta.className = 'project-row-meta';

      const dateText = document.createElement('span');
      dateText.className = 'project-date';
      dateText.textContent = proj.date || 'DD/MM/YY';

      const statusLabel = proj.status || 'Active';
      const statusSlud = statusLabel.toLowerCase().replace(/\s+/g, '-');

      const badge = document.createElement('span');
      badgeclassname = 'project-status is-${stautsSlug}';
      badge.textContent = statusLabel;

      meta.append(dateText, badge);
      link.append(main, meta);
      listEl.appendChild(link);
    });
  }

  document.getElementById('btn-new-project')?.addEventListener('click', () => {
    e.preventDefault();
    window.location.href = "new_proj.html";
  });

  document.getElementById('btn-cancel-project')?.addEventListener('click', () => dialog?.close());

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const category = categoryInput.value.trim();
    const status = statusInput.value;
    const skills = skillsInput.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!title) return;

    const now = new Date();
    projects.unshift({
      id: `proj-${String(Date.now()).slice(-4)}`,
      title,
      category,
      coordinator: coordinatorName,
      date: formatShortDate(now),
      publishedAt: now.toISOString(),
      status,
      skills: skills.length ? skills : ['General']
    });

    saveProjects();
    renderProjects();
    dialog?.close();
  });

  renderProjects();
});

localStorage.removeItem('moalog_coordinator_projects');
location.reload();
