const SKILL_OPTIONS = [
  'Figma', 'Laravel', 'JavaScript', 'React.js', 'MongoDB', 'MySQL',
  'Node.js', 'Draw.io', 'HTML', 'CSS', 'Python', 'PHP', 'C++',
  'Oracle Java', 'VS Code', 'Flutter', 'GitHub'
];

const DEFAULT_POSITIONS = [
  { label: '1. Frontend & UI Task', spots: '3 spot' },
  { label: '2. Database & API Task', spots: '2 spot' },
  { label: '3. QA & Documentation', spots: '3 spot' }
];

function getJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
  catch { return fallback; }
}

document.addEventListener('DOMContentLoaded', () => {
  const savedAvatar = localStorage.getItem('moalog_avatar');
  const navAvatar = document.getElementById('nav-avatar-box');
  if (savedAvatar && navAvatar) navAvatar.innerHTML = `<img src="${savedAvatar}" alt="Avatar" />`;

  const params = new URLSearchParams(window.location.search);
  const projectId = params.get('id') || localStorage.getItem('moalog_selected_project_id');
  let projects = getJSON('moalog_coordinator_projects', []);
  let current = projects.find((p) => p.id === projectId) || projects[0];

  if (!current) {
    current = {
      id: 'proj-1',
      title: 'PROJECT TEST DATABASE',
      category: 'Web Development for F&B',
      coordinator: 'Orked Mohd',
      status: 'Active',
      description: '',
      scope: '',
      responsibilities: '',
      skills: ['MySQL', 'HTML', 'CSS']
    };
  }

  const profile = getJSON('moalog_coordinator_profile', {});
  const headingEl = document.getElementById('heading-project-title');
  const coordEl = document.getElementById('coord-name-display');
  const statusSelect = document.getElementById('select-status');
  const statusDot = document.getElementById('status-dot');
  const titleInput = document.getElementById('input-project-title');
  const descInput = document.getElementById('input-description');
  const scopeInput = document.getElementById('input-scope');
  const respInput = document.getElementById('input-responsibilities');
  const skillsCloud = document.getElementById('skills-cloud');
  const positionsList = document.getElementById('positions-list');

  let selectedSkills = new Set(current.skills || []);

  function syncDot() {
    const st = statusSelect.value;
    statusDot.style.background = st === 'Active' ? '#49b85c' : st === 'Open' ? '#2f5fb3' : '#533b68';
  }

  headingEl.textContent = current.title || 'PROJECT TITLE';
  coordEl.textContent = current.coordinator || profile.name || 'Coordinator name';
  statusSelect.value = ['Active', 'Open', 'Completed'].includes(current.status) ? current.status : 'Active';
  syncDot();

  titleInput.value = current.title || '';
  descInput.value = current.description || current.category || '';
  scopeInput.value = current.scope || '';
  respInput.value = current.responsibilities || '';

  statusSelect.addEventListener('change', syncDot);

  SKILL_OPTIONS.forEach((skill) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `skill-chip${selectedSkills.has(skill) ? ' is-selected' : ''}`;
    btn.textContent = skill;
    btn.addEventListener('click', () => {
      if (selectedSkills.has(skill)) selectedSkills.delete(skill);
      else selectedSkills.add(skill);
      btn.classList.toggle('is-selected');
    });
    skillsCloud.appendChild(btn);
  });

  const assignments = getJSON('moalog_resource_assignments', []);
  const projectAssignments = assignments.filter((a) => !a.projectId || a.projectId === current.id);
  const rows = projectAssignments.length
    ? projectAssignments.map((a, i) => ({ label: `${i + 1}. ${a.task || a.resourceName}`, spots: `${a.qty} spot` }))
    : DEFAULT_POSITIONS;

  rows.forEach((r) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${r.label}</span><strong>${r.spots}</strong>`;
    positionsList.appendChild(li);
  });

  document.getElementById('link-resources')?.addEventListener('click', () => {
    localStorage.setItem('moalog_selected_project_id', current.id);
  });

  document.getElementById('project-details-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const updated = {
      ...current,
      title: titleInput.value.trim(),
      category: descInput.value.trim() || current.category,
      description: descInput.value.trim(),
      scope: scopeInput.value.trim(),
      responsibilities: respInput.value.trim(),
      status: statusSelect.value,
      skills: Array.from(selectedSkills)
    };
    const idx = projects.findIndex((p) => p.id === current.id);
    if (idx >= 0) projects[idx] = updated;
    else projects.unshift(updated);
    localStorage.setItem('moalog_coordinator_projects', JSON.stringify(projects));
    window.location.href = 'all-projects.html';
  });

  document.getElementById('btn-delete-project')?.addEventListener('click', () => {
    if (!confirm('Padam projek ini?')) return;
    projects = projects.filter((p) => p.id !== current.id);
    localStorage.setItem('moalog_coordinator_projects', JSON.stringify(projects));
    window.location.href = 'all-projects.html';
  });
});
