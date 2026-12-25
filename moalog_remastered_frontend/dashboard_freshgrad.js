const SEED_RECENT_PROJECTS = [
  { title: 'PROJECT TEST DATABASE', role: 'Backend Dev', status: 'open', label: 'Open' },
  { title: 'MOALOG UI REVAMP', role: 'Frontend Dev', status: 'in-progress', label: 'In Progress' },
  { title: 'CAMPUS EVENT TRACKER', role: 'UX/UI Design', status: 'review', label: 'Review' }
];

const SEED_APPLICATIONS = [
  { project: 'PROJECT TEST DATABASE', role: 'Backend Dev', status: 'accepted', label: 'Accepted' },
  { project: 'MOALOG UI REVAMP', role: 'Frontend Dev', status: 'review', label: 'Review' },
  { project: 'DATA PIPELINE AUDIT', role: 'Data Analysis', status: 'pending', label: 'Pending' }
];

function getJSON(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || 'null');
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch (err) {
    return fallback;
  }
}

function createStatusBadge(status, label) {
  const span = document.createElement('span');
  span.className = `status-badge is-${status}`;

  const dot = document.createElement('span');
  dot.className = 'status-dot';

  const text = document.createElement('span');
  text.textContent = label;

  span.append(dot, text);
  return span;
}

document.addEventListener('DOMContentLoaded', () => {
  // Nama & avatar dari localStorage jika ada
  const savedName = (localStorage.getItem('moalog_fullName') || '').trim();
  const greetingEl = document.getElementById('greeting-title');
  if (greetingEl && savedName) {
    const firstName = savedName.split(/\s+/)[0];
    greetingEl.textContent = `Hi, ${firstName}!`;
  }

  const savedAvatar = localStorage.getItem('moalog_avatar');
  const navAvatar = document.getElementById('nav-avatar-box');
  if (savedAvatar && navAvatar) {
    navAvatar.innerHTML = `<img src="${savedAvatar}" alt="User Menu" />`;
  }

  const recentProjects = getJSON('moalog_dashboard_recent', SEED_RECENT_PROJECTS);
  const applications = getJSON('moalog_dashboard_applications', SEED_APPLICATIONS);

  // Render Recent Projects
  const recentTbody = document.getElementById('recent-projects-tbody');
  if (recentTbody) {
    recentTbody.innerHTML = '';
    recentProjects.forEach((item) => {
      const tr = document.createElement('tr');

      const tdTitle = document.createElement('td');
      tdTitle.textContent = item.title;
      tdTitle.style.fontWeight = '600';

      const tdRole = document.createElement('td');
      tdRole.textContent = item.role;

      const tdStatus = document.createElement('td');
      tdStatus.appendChild(createStatusBadge(item.status, item.label));

      tr.append(tdTitle, tdRole, tdStatus);
      recentTbody.appendChild(tr);
    });
  }

  // Render Project Application Status
  const appTbody = document.getElementById('application-status-tbody');
  if (appTbody) {
    appTbody.innerHTML = '';
    applications.forEach((item) => {
      const tr = document.createElement('tr');

      const tdProj = document.createElement('td');
      tdProj.textContent = item.project;
      tdProj.style.fontWeight = '600';

      const tdRole = document.createElement('td');
      tdRole.textContent = item.role;

      const tdStatus = document.createElement('td');
      tdStatus.appendChild(createStatusBadge(item.status, item.label));

      tr.append(tdProj, tdRole, tdStatus);
      appTbody.appendChild(tr);
    });
  }

  // Kiraan KPI automatik
  const pendingCount = applications.filter((a) => a.status === 'pending').length;
  const inProgressCount = recentProjects.filter((p) => p.status === 'in-progress').length;
  const acceptedCount = applications.filter((a) => a.status === 'accepted').length;

  const setKPI = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(val);
  };

  setKPI('kpi-active-apps', applications.length);
  setKPI('kpi-assigned-tasks', recentProjects.length * 3);
  setKPI('kpi-milestones', Math.max(1, acceptedCount * 3));
  setKPI('kpi-deliverables', acceptedCount * 4 + 1);

  const pendingSub = document.getElementById('kpi-pending-sub');
  if (pendingSub) pendingSub.textContent = `${pendingCount} pending review`;

  const tasksSub = document.getElementById('kpi-tasks-sub');
  if (tasksSub) tasksSub.textContent = `${inProgressCount} in progress`;
});
