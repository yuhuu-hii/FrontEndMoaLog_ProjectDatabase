const SEED_TEAM = [
  { initials: 'OR', name: 'Orked', role: 'Frontend' },
  { initials: 'AI', name: 'Aiman', role: 'Backend' },
  { initials: 'SA', name: 'Sarah K.', role: 'UI/UX' },
  { initials: 'FA', name: 'Farah', role: 'QA' },
  { initials: 'HA', name: 'Haziq', role: 'Database' }
];

const SEED_MILESTONES = [
  { id: 'M1', name: 'M1: Requirement & Scope', dueDate: 'Nov 15', completionDate: 'Nov 14', status: 'Completed', progress: 100 },
  { id: 'M2', name: 'M2: Core Backend & DB', dueDate: 'Dec 10', completionDate: '--', status: 'In Progress', progress: 75 },
  { id: 'M3', name: 'M3: Frontend Integration', dueDate: 'Dec 28', completionDate: '--', status: 'Pending', progress: 20 }
];

const SEED_TASKS = [
  { id: 'T-01', name: 'Research & ERD', assignee: 'Haziq', milestoneId: 'M1', status: 'Completed', progress: 100, dependsOn: 'N/A' },
  { id: 'T-02', name: 'Wireframe UI', assignee: 'Sarah K.', milestoneId: 'M1', status: 'Completed', progress: 100, dependsOn: 'T-01' },
  { id: 'T-03', name: 'Build REST API', assignee: 'Aiman', milestoneId: 'M2', status: 'In Progress', progress: 75, dependsOn: 'T-01' },
  { id: 'T-04', name: 'Database Optimization', assignee: 'Haziq', milestoneId: 'M2', status: 'In Progress', progress: 50, dependsOn: 'T-03' },
  { id: 'T-05', name: 'Connect Frontend UI', assignee: 'Orked', milestoneId: 'M3', status: 'Pending', progress: 0, dependsOn: 'T-03' }
];

const SEED_DELIVERABLES = [
  { id: 'del-1', name: 'User Flow Diagram', milestoneId: 'M1', submittedBy: 'Sarah K.', file: 'user_flow.pdf', status: 'Approved' },
  { id: 'del-2', name: 'Database Schema', milestoneId: 'M2', submittedBy: 'Haziq', file: 'schema.sql', status: 'Approved' },
  { id: 'del-3', name: 'API Endpoints v1', milestoneId: 'M2', submittedBy: 'Aiman', file: 'api_endpoints_v1.zip', status: 'Pending' },
  { id: 'del-4', name: 'Context Diagram', milestoneId: 'M2', submittedBy: 'Orked', file: 'context.png', status: 'Declined' }
];

const SEED_RISKS = [
  { id: 'R-01', description: 'Database timeout on peak hours', severity: 'High', detectionDate: '2026-11-20', mitigation: 'Load balancing and query indexing', status: 'Open', lastUpdate: 'Fixed minor bugs' },
  { id: 'R-02', description: 'API schema change delay', severity: 'Medium', detectionDate: '2026-12-02', mitigation: 'Freeze v1 endpoints before UI integration', status: 'In Progress', lastUpdate: 'Pending review' }
];

function getJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
  catch { return fallback; }
}

function slugStatus(val) {
  return String(val || '').toLowerCase().replace(/\s+/g, '-');
}

document.addEventListener('DOMContentLoaded', () => {
  const savedAvatar = localStorage.getItem('moalog_avatar');
  const navAvatar = document.getElementById('nav-avatar-box');
  if (savedAvatar && navAvatar) navAvatar.innerHTML = `<img src="${savedAvatar}" alt="Avatar" />`;

  const params = new URLSearchParams(window.location.search);
  const projectId = params.get('id') || localStorage.getItem('moalog_selected_project_id') || 'proj-1';
  const projects = getJSON('moalog_coordinator_projects', []);
  const profile = getJSON('moalog_coordinator_profile', {});
  const currentProject = projects.find((p) => p.id === projectId) || {
    id: projectId,
    title: 'PROJECT TEST DATABASE',
    coordinator: profile.name || 'dhia',
    status: 'Active'
  };

  document.getElementById('project-title').textContent = currentProject.title || 'PROJECT TEST DATABASE';
  document.getElementById('coordinator-name').textContent = currentProject.coordinator || profile.name || 'dhia';

  const badge = document.getElementById('project-status-badge');
  const projStatus = currentProject.status || 'Active';
  badge.textContent = projStatus;
  badge.className = `status-pill is-${slugStatus(projStatus)}`;

  const storageKey = `moalog_active_tracker_${currentProject.id}`;
  const state = {
    team: SEED_TEAM,
    milestones: SEED_MILESTONES,
    tasks: SEED_TASKS,
    deliverables: SEED_DELIVERABLES,
    risks: SEED_RISKS,
    ...getJSON(storageKey, {})
  };

  function saveState() {
    localStorage.setItem(storageKey, JSON.stringify(state));
  }

  function recalculateProgressFromDeliverables(milestoneId) {
    // Kemas kini task milik assignee yang deliverable-nya di-approve
    const approvedByAssignee = new Set(
      state.deliverables
        .filter((d) => d.milestoneId === milestoneId && d.status === 'Approved')
        .map((d) => d.submittedBy)
    );

    const msTasks = state.tasks.filter((t) => t.milestoneId === milestoneId);
    msTasks.forEach((task) => {
      if (approvedByAssignee.has(task.assignee)) {
        task.progress = 100;
        task.status = 'Completed';
      }
    });

    // Buka kunci task yang bergantung pada task Completed
    const completedIds = new Set(state.tasks.filter((t) => t.status === 'Completed').map((t) => t.id));
    state.tasks.forEach((task) => {
      if (task.status === 'Pending' && task.dependsOn !== 'N/A' && completedIds.has(task.dependsOn)) {
        task.status = 'In Progress';
        if (task.progress === 0) task.progress = 25;
      }
    });

    // Kemas kini progress & status milestone berdasarkan purata task
    const ms = state.milestones.find((m) => m.id === milestoneId);
    if (ms && msTasks.length > 0) {
      const avg = Math.round(msTasks.reduce((sum, t) => sum + Number(t.progress || 0), 0) / msTasks.length);
      ms.progress = avg;
      if (avg === 100) {
        ms.status = 'Completed';
        if (ms.completionDate === '--') ms.completionDate = 'Today';
      } else if (avg > 0 && ms.status === 'Pending') {
        ms.status = 'In Progress';
      }
    }
  }

  function renderTeam() {
    const wrap = document.getElementById('team-members-list');
    wrap.innerHTML = state.team.map((m) => `
      <div class="member-item">
        <span class="member-avatar">${m.initials}</span>
        <span class="member-name">${m.name}</span>
        <span class="member-role">${m.role}</span>
      </div>
    `).join('');
  }

  function renderMilestones() {
    const tbody = document.getElementById('milestones-tbody');
    const summary = document.getElementById('milestone-summary');
    const total = state.milestones.length;
    const completed = state.milestones.filter((m) => m.status === 'Completed').length;
    const behind = state.milestones.filter((m) => m.status === 'Pending').length;

    summary.innerHTML = `
      <span class="summary-chip">Total ${total}</span>
      <span class="summary-chip">Completed ${completed}</span>
      <span class="summary-chip">Behind ${behind}</span>
    `;

    tbody.innerHTML = state.milestones.map((m) => `
      <tr>
        <td><strong>${m.name}</strong></td>
        <td>${m.dueDate}</td>
        <td>${m.completionDate}</td>
        <td><span class="status-pill is-${slugStatus(m.status)}">${m.status}</span></td>
        <td>
          <div class="progress-wrap">
            <span>${m.progress}%</span>
            <div class="progress-track"><div class="progress-fill" style="width:${m.progress}%"></div></div>
          </div>
        </td>
      </tr>
    `).join('');

    const opts = '<option value="all">All Milestones</option>' +
      state.milestones.map((m) => `<option value="${m.id}">${m.id}</option>`).join('');

    const fMs = document.getElementById('filter-milestone');
    const fDelMs = document.getElementById('filter-del-milestone');
    const prevF = fMs.value;
    const prevDel = fDelMs.value;
    fMs.innerHTML = opts;
    fDelMs.innerHTML = opts;
    if ([...fMs.options].some((o) => o.value === prevF)) fMs.value = prevF;
    if ([...fDelMs.options].some((o) => o.value === prevDel)) fDelMs.value = prevDel;
  }

  function renderTasks() {
    const q = (document.getElementById('task-search').value || '').trim().toLowerCase();
    const ms = document.getElementById('filter-milestone').value;
    const st = document.getElementById('filter-task-status').value;
    const tbody = document.getElementById('tasks-tbody');

    const rows = state.tasks.filter((t) => {
      const matchMs = ms === 'all' || t.milestoneId === ms;
      const matchSt = st === 'all' || t.status === st;
      const matchQ = !q || `${t.id} ${t.name} ${t.assignee} ${t.dependsOn}`.toLowerCase().includes(q);
      return matchMs && matchSt && matchQ;
    });

    tbody.innerHTML = rows.map((t) => `
      <tr>
        <td><strong>${t.name}</strong></td>
        <td>${t.assignee}</td>
        <td><span class="status-pill is-${slugStatus(t.status)}">${t.status}</span></td>
        <td>
          <div class="progress-wrap">
            <span>${t.progress}%</span>
            <div class="progress-track"><div class="progress-fill" style="width:${t.progress}%"></div></div>
          </div>
        </td>
        <td>${t.dependsOn}</td>
      </tr>
    `).join('') || '<tr><td colspan="5">No matching tasks.</td></tr>';
  }

  function renderDeliverables() {
    const q = (document.getElementById('deliverable-search').value || '').trim().toLowerCase();
    const ms = document.getElementById('filter-del-milestone').value;
    const tbody = document.getElementById('deliverables-tbody');

    const rows = state.deliverables.filter((d) => {
      const matchMs = ms === 'all' || d.milestoneId === ms;
      const matchQ = !q || `${d.name} ${d.submittedBy} ${d.file}`.toLowerCase().includes(q);
      return matchMs && matchQ;
    });

    tbody.innerHTML = '';
    rows.forEach((d) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${d.name}</strong></td>
        <td>${d.milestoneId}</td>
        <td>${d.submittedBy}</td>
        <td><a href="#" class="file-link" onclick="return false;">${d.file}</a></td>
        <td><span class="status-pill is-${slugStatus(d.status)}">${d.status}</span></td>
        <td class="action-col"></td>
      `;

      const actionTd = tr.querySelector('.action-col');
      if (d.status === 'Pending') {
        const box = document.createElement('div');
        box.className = 'action-btns';

        const appBtn = document.createElement('button');
        appBtn.type = 'button';
        appBtn.className = 'btn-approve-xs';
        appBtn.textContent = 'Approve';
        appBtn.addEventListener('click', () => {
          d.status = 'Approved';
          recalculateProgressFromDeliverables(d.milestoneId);
          saveState();
          renderAll();
        });

        const decBtn = document.createElement('button');
        decBtn.type = 'button';
        decBtn.className = 'btn-decline-xs';
        decBtn.textContent = 'Decline';
        decBtn.addEventListener('click', () => {
          d.status = 'Declined';
          saveState();
          renderDeliverables();
        });

        box.append(appBtn, decBtn);
        actionTd.appendChild(box);
      } else {
        actionTd.textContent = '—';
      }
      tbody.appendChild(tr);
    });
  }

  function renderRisks() {
    const tbody = document.getElementById('risks-tbody');
    tbody.innerHTML = '';

    state.risks.forEach((r) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${r.id}</strong></td>
        <td>${r.description}</td>
        <td><span class="status-pill is-${slugStatus(r.severity)}">${r.severity}</span></td>
        <td>${r.detectionDate}</td>
        <td>${r.mitigation}</td>
        <td class="risk-status-col"></td>
        <td class="risk-update-col"></td>
      `;

      const sel = document.createElement('select');
      sel.className = 'inline-select';
      ['Open', 'In Progress', 'Resolved'].forEach((st) => {
        const opt = document.createElement('option');
        opt.value = st;
        opt.textContent = st;
        if (r.status === st) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener('change', () => {
        r.status = sel.value;
        saveState();
      });

      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'inline-input';
      inp.value = r.lastUpdate || '';
      inp.addEventListener('change', () => {
        r.lastUpdate = inp.value.trim();
        saveState();
      });

      tr.querySelector('.risk-status-col').appendChild(sel);
      tr.querySelector('.risk-update-col').appendChild(inp);
      tbody.appendChild(tr);
    });
  }

  function renderAll() {
    renderTeam();
    renderMilestones();
    renderTasks();
    renderDeliverables();
    renderRisks();
  }

  // Modals
  const msDialog = document.getElementById('milestone-dialog');
  document.getElementById('btn-add-milestone')?.addEventListener('click', () => msDialog?.showModal());
  document.getElementById('cancel-ms-btn')?.addEventListener('click', () => msDialog?.close());
  document.getElementById('milestone-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = document.getElementById('ms-code').value.trim().toUpperCase();
    const title = document.getElementById('ms-title').value.trim();
    const dueDate = document.getElementById('ms-due').value.trim();
    state.milestones.push({
      id: code,
      name: `${code}: ${title}`,
      dueDate,
      completionDate: '--',
      status: 'Pending',
      progress: 0
    });
    saveState();
    renderAll();
    msDialog?.close();
    e.target.reset();
  });

  const riskDialog = document.getElementById('risk-dialog');
  document.getElementById('btn-open-risk-modal')?.addEventListener('click', () => riskDialog?.showModal());
  document.getElementById('cancel-risk-btn')?.addEventListener('click', () => riskDialog?.close());
  document.getElementById('risk-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nextNum = String(state.risks.length + 1).padStart(2, '0');
    state.risks.push({
      id: `R-${nextNum}`,
      description: document.getElementById('risk-desc').value.trim(),
      severity: document.getElementById('risk-severity').value,
      detectionDate: document.getElementById('risk-date').value,
      mitigation: document.getElementById('risk-mitigation').value.trim(),
      status: 'Open',
      lastUpdate: 'Newly logged'
    });
    saveState();
    renderRisks();
    riskDialog?.close();
    e.target.reset();
  });

  ['task-search', 'filter-milestone', 'filter-task-status'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', renderTasks);
    document.getElementById(id)?.addEventListener('change', renderTasks);
  });
  ['deliverable-search', 'filter-del-milestone'].forEach((id) => {
    document.getElementById(id)?.addEventListener('input', renderDeliverables);
    document.getElementById(id)?.addEventListener('change', renderDeliverables);
  });

  renderAll();
});
