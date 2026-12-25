const SEED_PROJECT_DETAILS = {
  'proj-1': {
    id: 'proj-1',
    title: 'PROJECT TEST DATABASE',
    status: 'Active',
    statusColor: '#43b55a',
    description: 'Web Development for F&B',
    scope: [
      'Design relational database schema for orders, menu, and outlets',
      'Build RESTful endpoints for kitchen and cashier sync',
      'Provide basic reporting export for outlet managers'
    ],
    responsibilities: [
      'Maintain migration scripts and seed data',
      'Write API documentation and integration tests',
      'Coordinate weekly demo with project coordinator'
    ],
    coordinator: {
      name: 'dhia',
      position: 'Database Lead',
      company: 'MoaLog Partner Lab',
      bio: 'Focuses on backend architecture, PostgreSQL tuning, and mentoring fresh graduates.'
    },
    positions: [
      { title: 'Backend Engineer', spots: '3 spot', state: 'full', badge: 'FULL' },
      { title: 'Frontend Developer', spots: '2 spot', state: 'vacant', badge: 'VACANT' },
      { title: 'QA & Docs', spots: '3 spot', state: 'partial', badge: '1/3' }
    ],
    skills: ['Figma', 'Laravel', 'JavaScript', 'MySQL', 'React.js', 'MongoDB']
  }
};

function getProjectIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id') || localStorage.getItem('moalog_selected_project_id') || 'proj-1';
}

function loadProjectData(projectId) {
  try {
    const storedList = JSON.parse(localStorage.getItem('moalog_discover_projects') || '[]');
    const match = Array.isArray(storedList) ? storedList.find((p) => p.id === projectId) : null;
    if (match && match.scope) return match;
  } catch (err) {
    // fallback ke coordinator projects / seed
  }

  try {
    const coordList = JSON.parse(localStorage.getItem('moalog_coordinator_projects') || '[]');
    const coordMatch = Array.isArray(coordList) ? coordList.find((p) => p.id === projectId) : null;
    if (coordMatch) {
      return {
        ...SEED_PROJECT_DETAILS['proj-1'],
        id: coordMatch.id,
        title: coordMatch.title || 'PROJECT TITLE',
        status: coordMatch.status || 'Active',
        description: coordMatch.category || coordMatch.description || '-',
        coordinator: {
          ...SEED_PROJECT_DETAILS['proj-1'].coordinator,
          name: coordMatch.coordinator || 'Coordinator name'
        },
        skills: Array.isArray(coordMatch.skills) && coordMatch.skills.length
          ? coordMatch.skills
          : SEED_PROJECT_DETAILS['proj-1'].skills
      };
    }
  } catch (err) {
    // fallback ke seed
  }

  return SEED_PROJECT_DETAILS[projectId] || SEED_PROJECT_DETAILS['proj-1'];
}

document.addEventListener('DOMContentLoaded', () => {
  const savedAvatar = localStorage.getItem('moalog_avatar');
  const navAvatar = document.getElementById('nav-avatar-box');
  if (savedAvatar && navAvatar) {
    navAvatar.innerHTML = `<img src="${savedAvatar}" alt="User Menu" />`;
  }

  const projectId = getProjectIdFromUrl();
  const project = loadProjectData(projectId);

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && value) el.textContent = value;
  };

  setText('project-title', project.title);
  setText('project-coordinator-inline', project.coordinator?.name || 'Coordinator name');
  setText('project-status-label', project.status || 'Active');
  setText('project-description', project.description || '-');
  setText('coord-name', project.coordinator?.name || 'COORDINATOR NAME');
  setText('coord-position', project.coordinator?.position || 'Position');
  setText('coord-company', project.coordinator?.company || 'Company/institution name');

  const statusDot = document.getElementById('project-status-dot');
  if (statusDot && project.statusColor) {
    statusDot.style.backgroundColor = project.statusColor;
  }

  const fillOrderedList = (id, items) => {
    const ol = document.getElementById(id);
    if (!ol) return;
    ol.innerHTML = '';
    const list = Array.isArray(items) && items.length > 0 ? items : ['-'];
    list.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      ol.appendChild(li);
    });
  };

  fillOrderedList('project-scope-list', project.scope);
  fillOrderedList('project-responsibilities-list', project.responsibilities);

  // Positions In-Search
  const positionsList = document.getElementById('positions-list');
  if (positionsList) {
    positionsList.innerHTML = '';
    const positions = Array.isArray(project.positions) ? project.positions : [];

    positions.forEach((pos, idx) => {
      const li = document.createElement('li');
      li.className = 'position-row';

      const title = document.createElement('span');
      title.textContent = `${idx + 1}. ${pos.title}`;

      const spots = document.createElement('span');
      spots.className = 'position-spots';
      spots.textContent = pos.spots || '';

      const badge = document.createElement('span');
      badge.className = `slot-pill is-${pos.state || 'vacant'}`;
      badge.textContent = pos.badge || 'VACANT';

      li.append(title, spots, badge);
      positionsList.appendChild(li);
    });
  }

  // Skills Needed
  const skillsWrap = document.getElementById('skills-needed-list');
  if (skillsWrap) {
    skillsWrap.innerHTML = '';
    (project.skills || []).forEach((skill) => {
      const chip = document.createElement('span');
      chip.className = 'skill-chip';
      chip.textContent = skill;
      skillsWrap.appendChild(chip);
    });
  }

  // About coordinator
  const aboutBtn = document.getElementById('btn-about-coord');
  if (aboutBtn) {
    aboutBtn.addEventListener('click', () => {
      const bio =
        project.coordinator?.bio || 'Coordinator profile details will be synced from backend.';
      alert(`${project.coordinator?.name || 'Coordinator'}: ${bio}`);
    });
  }

  // Apply button -> buka apply_project.html
  const appliedKey = `moalog_applied_${project.id}`;
  const bottomApplyBtn = document.getElementById('btn-apply-bottom');

  const syncApplyButton = () => {
    if (!bottomApplyBtn) return;
    const isApplied = localStorage.getItem(appliedKey) === 'true';
    bottomApplyBtn.disabled = isApplied;
    bottomApplyBtn.textContent = isApplied ? 'Application Submitted' : 'Apply for Project';
  };

  syncApplyButton();

  bottomApplyBtn?.addEventListener('click', () => {
    if (localStorage.getItem(appliedKey) === 'true') return;
    window.location.href = `apply_project.html?id=${encodeURIComponent(project.id)}`;
  });
});
