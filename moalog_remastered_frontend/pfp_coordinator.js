const DEFAULT_COORDINATOR = {
  name: 'Orked Mohd',
  position: 'Project Coordinator',
  company: 'MOALOG',
  email: 'orkedmohd.dev@gmail.com',
  phone: '(+60)12-345-6789',
  linkedin: 'https://linkedin.com/orked',
  bio: "[coordinator's descriptions]",
  stats: {
    freshgrads: 57,
    launched: 57,
    portfolios: 57
  }
};

const SEED_LAUNCHED_PROJECTS = [
  {
    id: 'proj-1',
    title: 'PROJECT TEST DATABASE',
    coordinator: 'Orked Mohd',
    date: '22/12/26',
    publishedAt: '2026-12-22T14:00:00Z',
    status: 'Active',
    skills: ['MySQL', 'Backend', 'API']
  },
  {
    id: 'proj-2',
    title: 'MOALOG UI REVAMP',
    coordinator: 'Orked Mohd',
    date: '18/12/26',
    publishedAt: '2026-12-18T09:30:00Z',
    status: 'Open',
    skills: ['Figma', 'HTML/CSS', 'JS']
  },
  {
    id: 'proj-3',
    title: 'CAMPUS PORTAL',
    coordinator: 'Orked Mohd',
    date: '01/12/26',
    publishedAt: '2026-12-01T11:00:00Z',
    status: 'In Progress',
    skills: ['React', 'Node', 'QA']
  },
  {
    id: 'proj-4',
    title: 'INVENTORY SYNC',
    coordinator: 'Orked Mohd',
    date: '15/11/26',
    publishedAt: '2026-11-15T08:00:00Z',
    status: 'Completed',
    skills: ['SQL', 'Docs', 'API']
  },
  {
    id: 'proj-5',
    title: 'RESUME PARSER',
    coordinator: 'Orked Mohd',
    date: '02/11/26',
    publishedAt: '2026-11-02T10:00:00Z',
    status: 'Open',
    skills: ['Python', 'ML', 'UI']
  },
  {
    id: 'proj-6',
    title: 'ARCHIVE PORTAL',
    coordinator: 'Orked Mohd',
    date: '10/10/26',
    publishedAt: '2026-10-10T10:00:00Z',
    status: 'Completed',
    skills: ['SQL', 'UI']
  }
];

function getJSON(key, fallback) {
  try {
    const raw = JSON.parse(localStorage.getItem(key) || 'null');
    return raw ?? fallback;
  } catch (err) {
    return fallback;
  }
}

function parseFallbackDate(dateStr) {
  if (!dateStr) return 0;
  const parts = dateStr.split('/');
  if (parts.length !== 3) return 0;
  const [dd, mm, yy] = parts.map(Number);
  const fullYear = yy < 100 ? 2000 + yy : yy;
  return new Date(fullYear, (mm || 1) - 1, dd || 1).getTime();
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

document.addEventListener('DOMContentLoaded', () => {
  const savedAvatar = localStorage.getItem('moalog_avatar');
  if (savedAvatar) {
    const navAv = document.getElementById('nav-avatar-box');
    const lgAv = document.getElementById('coord-avatar-lg');
    if (navAv) navAv.innerHTML = `<img src="${savedAvatar}" alt="Coordinator Avatar" />`;
    if (lgAv) lgAv.innerHTML = `<img src="${savedAvatar}" alt="Coordinator Avatar" />`;
  }

  const sessionUser = getJSON('moalog_current_user', {});
  const savedProfile = getJSON('moalog_coordinator_profile', {});

  const profile = {
    ...DEFAULT_COORDINATOR,
    ...savedProfile,
    name:
      savedProfile.name ||
      sessionUser.name ||
      localStorage.getItem('moalog_fullName') ||
      DEFAULT_COORDINATOR.name,
    position:
      savedProfile.position ||
      sessionUser.position ||
      DEFAULT_COORDINATOR.position,
    company:
      savedProfile.company ||
      sessionUser.company ||
      DEFAULT_COORDINATOR.company,
    email:
      savedProfile.email ||
      sessionUser.email ||
      localStorage.getItem('moalog_email') ||
      DEFAULT_COORDINATOR.email,
    phone:
      savedProfile.phone ||
      localStorage.getItem('moalog_phone') ||
      DEFAULT_COORDINATOR.phone,
    linkedin:
      savedProfile.linkedin ||
      localStorage.getItem('moalog_linkedin') ||
      DEFAULT_COORDINATOR.linkedin,
    bio:
      savedProfile.bio ||
      localStorage.getItem('moalog_bio') ||
      DEFAULT_COORDINATOR.bio
  };

  let projects = getJSON('moalog_coordinator_projects', SEED_LAUNCHED_PROJECTS);
  if (!Array.isArray(projects) || projects.length === 0) {
    projects = [...SEED_LAUNCHED_PROJECTS];
  }

  let editingProjectId = null;

    const activeSession = getJSON('moalog_current_user', null);
  if (!activeSession) {
    window.location.href = 'signin.html';
    return;
  }
  if (!activeSession.role) {
    window.location.href = 'role.html';
    return;
  }
  if (activeSession.role !== 'coordinator') {
    if (activeSession.role === 'admin') {
      window.location.href = 'admin.html';
    } else {
      window.location.href = 'dashboard.html';
    }
    return;
  }

  function renderProfile() {
    setText('coord-name', profile.name || '-');
    setText('coord-position', profile.position || '-');
    setText('coord-company', profile.company || '-');
    setText('coord-email', profile.email || '-');
    setText('coord-phone', profile.phone || '-');

    const linkedinText = (profile.linkedin || '').trim();
    setText('coord-linkedin', linkedinText || '-');
    const linkedinLink = document.getElementById('coord-linkedin-link');
    if (linkedinLink) {
      linkedinLink.href = linkedinText || '#';
    }

    const cleanBio = (profile.bio || '').trim();
    setText('coord-bio', cleanBio || 'No description provided.');

    setText('stat-freshgrads', String(profile.stats?.freshgrads ?? 57));
    setText('stat-launched', String(projects.length));
    setText('stat-portfolios', String(profile.stats?.portfolios ?? 57));
  }

  function renderProjects() {
    const container = document.getElementById('launched-projects-container');
    if (!container) return;

    const topFiveNewest = [...projects]
      .sort((a, b) => {
        const timeA = a.publishedAt ? new Date(a.publishedAt).getTime() : parseFallbackDate(a.date);
        const timeB = b.publishedAt ? new Date(b.publishedAt).getTime() : parseFallbackDate(b.date);
        return timeB - timeA;
      })
      .slice(0, 5);

    container.innerHTML = '';
    topFiveNewest.forEach((proj) => {
      const row = document.createElement('article');
      row.className = 'proj-compact-row';

      const main = document.createElement('div');
      main.className = 'proj-compact-main';

      const datePill = document.createElement('span');
      datePill.className = 'proj-date-pill';
      datePill.textContent = proj.date || 'DD/MM/YY';

      const miniCoord = document.createElement('p');
      miniCoord.className = 'proj-coord-mini';
      miniCoord.textContent = proj.coordinator || profile.name;

      const title = document.createElement('h3');
      title.className = 'proj-title';
      title.textContent = proj.title;

      const skillsWrap = document.createElement('div');
      skillsWrap.className = 'proj-skills';
      (proj.skills || []).slice(0, 4).forEach((sk) => {
        const tag = document.createElement('span');
        tag.className = 'proj-skill-tag';
        tag.textContent = sk;
        skillsWrap.appendChild(tag);
      });

      main.append(datePill, miniCoord, title, skillsWrap);

      const side = document.createElement('div');
      side.className = 'proj-compact-side';

      const dot = document.createElement('span');
      dot.className = 'proj-status-dot';
      dot.title = proj.status || 'Active';

      const actions = document.createElement('div');
      actions.className = 'proj-compact-actions';

      const miniAv = document.createElement('span');
      miniAv.className = 'proj-mini-avatar';
      miniAv.textContent = (proj.coordinator || profile.name).slice(0, 2).toUpperCase();

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn-card-edit';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => openProjectModal(proj));

      const detailsLink = document.createElement('a');
      detailsLink.className = 'btn-card-details';
      detailsLink.href = `project-details.html?id=${encodeURIComponent(proj.id)}`;
      detailsLink.textContent = 'Details';
      detailsLink.addEventListener('click', () => {
        localStorage.setItem('moalog_selected_project_id', proj.id);
      });

      actions.append(miniAv, editBtn, detailsLink);
      side.append(dot, actions);
      row.append(main, side);
      container.appendChild(row);
    });
  }

  // Edit Project Modal
  const projectDialog = document.getElementById('edit-project-dialog');
  const projectForm = document.getElementById('edit-project-form');

  function openProjectModal(proj) {
    editingProjectId = proj.id;
    const titleInput = document.getElementById('input-proj-title');
    const statusSelect = document.getElementById('input-proj-status');
    if (titleInput) titleInput.value = proj.title || '';
    if (statusSelect) statusSelect.value = proj.status || 'Active';
    projectDialog?.showModal();
  }

  document.getElementById('btn-cancel-project')?.addEventListener('click', () => projectDialog?.close());

  projectForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!editingProjectId) return;
    const nextTitle = document.getElementById('input-proj-title')?.value.trim() || '';
    const nextStatus = document.getElementById('input-proj-status')?.value || 'Active';
    projects = projects.map((p) =>
      p.id === editingProjectId ? { ...p, title: nextTitle, status: nextStatus } : p
    );
    localStorage.setItem('moalog_coordinator_projects', JSON.stringify(projects));
    editingProjectId = null;
    renderProjects();
    projectDialog?.close();
  });

  renderProfile();
  renderProjects();
});
