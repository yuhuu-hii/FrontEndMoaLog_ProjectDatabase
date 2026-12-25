const SEED_WORKSPACE = {
  projectId: 'proj-1',
  title: 'PROJECT TEST DATABASE',
  coordinator: 'dhia',
  status: 'Active',
  team: [
    { name: 'Orked', role: 'Frontend' },
    { name: 'Aiman', role: 'Backend' },
    { name: 'Sarah K.', role: 'UI/UX' },
    { name: 'Farah', role: 'QA' },
    { name: 'Haziq', role: 'Database' }
  ],
  milestones: [
    { id: 'M1', name: 'M1: Requirement & Scope', due: 'Nov 15', completed: 'Nov 14', status: 'done', progress: 100 },
    { id: 'M2', name: 'M2: Core Backend & DB', due: 'Dec 10', completed: '--', status: 'in-progress', progress: 75 },
    { id: 'M3', name: 'M3: Frontend Integration', due: 'Dec 28', completed: '--', status: 'pending', progress: 20 }
  ],
  tasks: [
    { id: 'T-01', name: 'Research & ERD', assignee: 'Haziq', milestoneId: 'M1', status: 'done', progress: 100, dependsOn: 'N/A' },
    { id: 'T-02', name: 'Wireframe UI', assignee: 'Sarah K.', milestoneId: 'M1', status: 'done', progress: 100, dependsOn: 'T-01' },
    { id: 'T-03', name: 'Build REST API', assignee: 'Aiman', milestoneId: 'M2', status: 'in-progress', progress: 75, dependsOn: 'T-01' },
    { id: 'T-04', name: 'Database Optimization', assignee: 'Haziq', milestoneId: 'M2', status: 'in-progress', progress: 50, dependsOn: 'T-03' },
    { id: 'T-05', name: 'Connect Frontend UI', assignee: 'Orked', milestoneId: 'M3', status: 'pending', progress: 0, dependsOn: 'T-03' }
  ],
  deliverables: [
    { id: 'D-01', name: 'User Flow Diagram', milestoneId: 'M1', submittedBy: 'Sarah K.', fileName: 'user_flow.pdf', fileUrl: '', status: 'approved' },
    { id: 'D-02', name: 'Database Schema', milestoneId: 'M2', submittedBy: 'Haziq', fileName: 'schema.sql', fileUrl: '', status: 'approved' },
    { id: 'D-03', name: 'API Endpoints v1', milestoneId: 'M2', submittedBy: 'Aiman', fileName: 'api_endpoints_v1.zip', fileUrl: '', status: 'pending' },
    { id: 'D-04', name: 'Context Diagram', milestoneId: 'M2', submittedBy: 'Orked', fileName: 'context.png', fileUrl: '', status: 'declined' }
  ],
  risks: [
    {
      id: 'R-01',
      description: 'Database timeout on peak hours',
      severity: 'High',
      date: '2026-11-20',
      mitigation: 'Load balancing and query indexing',
      status: 'open',
      lastUpdate: 'Fixed minor bugs'
    },
    {
      id: 'R-02',
      description: 'API schema change delay',
      severity: 'Medium',
      date: '2026-12-02',
      mitigation: 'Freeze v1 endpoints before UI integration',
      status: 'in-progress',
      lastUpdate: 'Pending review'
    }
  ]
};

const STATUS_LABELS = {
  done: 'Completed',
  'in-progress': 'In Progress',
  pending: 'Pending',
  approved: 'Approved',
  declined: 'Declined',
  open: 'Open',
  resolved: 'Resolved'
};

function getProjectId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id') || localStorage.getItem('moalog_selected_project_id') || 'proj-1';
}

function makeStatusPill(statusKey, customLabel) {
  const span = document.createElement('span');
  span.className = `status-pill is-${statusKey}`;
  const dot = document.createElement('span');
  dot.className = 'status-dot';
  const text = document.createElement('span');
  text.textContent = customLabel || STATUS_LABELS[statusKey] || statusKey;
  span.append(dot, text);
  return span;
}

function makeProgressCell(pct) {
  const wrap = document.createElement('div');
  wrap.className = 'progress-cell';
  const label = document.createElement('span');
  label.className = 'progress-pct';
  label.textContent = `${pct}%`;
  const track = document.createElement('div');
  track.className = 'progress-track';
  const fill = document.createElement('div');
  fill.className = 'progress-fill';
  fill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
  track.appendChild(fill);
  wrap.append(label, track);
  return wrap;
}

document.addEventListener('DOMContentLoaded', () => {
  const savedAvatar = localStorage.getItem('moalog_avatar');
  const navAvatar = document.getElementById('nav-avatar-box');
  if (savedAvatar && navAvatar) {
    navAvatar.innerHTML = `<img src="${savedAvatar}" alt="User Menu" />`;
  }

  const projectId = getProjectId();
  const storageKey = `moalog_deliverables_${projectId}`;
  const currentUserName = (localStorage.getItem('moalog_fullName') || 'FreshGrad').trim();

  function loadDeliverables() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (Array.isArray(saved)) return saved;
    } catch (err) {
      // fallback
    }
    return [...SEED_WORKSPACE.deliverables];
  }

  function saveDeliverables(list) {
    localStorage.setItem(storageKey, JSON.stringify(list));
  }

  let deliverables = loadDeliverables();

  // Header
  document.getElementById('ws-project-title').textContent = SEED_WORKSPACE.title;
  document.getElementById('ws-coordinator').textContent = SEED_WORKSPACE.coordinator;
  document.getElementById('ws-status-badge').textContent = SEED_WORKSPACE.status;

  // Team members
  const teamList = document.getElementById('team-members-list');
  SEED_WORKSPACE.team.forEach((m) => {
    const card = document.createElement('div');
    card.className = 'team-member';
    const av = document.createElement('div');
    av.className = 'member-avatar';
    av.textContent = m.name.slice(0, 2).toUpperCase();
    const nm = document.createElement('span');
    nm.className = 'member-name';
    nm.textContent = m.name;
    const rl = document.createElement('span');
    rl.className = 'member-role';
    rl.textContent = m.role;
    card.append(av, nm, rl);
    teamList.appendChild(card);
  });

  // Milestones & dropdown options
  const msTbody = document.getElementById('milestones-tbody');
  const taskMsFilter = document.getElementById('task-milestone-filter');
  const delivMsFilter = document.getElementById('deliverable-milestone-filter');
  const delivMsSelect = document.getElementById('deliv-milestone');

  const completedMs = SEED_WORKSPACE.milestones.filter((m) => m.status === 'done').length;
  const behindMs = SEED_WORKSPACE.milestones.filter((m) => m.status === 'pending').length;
  document.getElementById('ms-total').textContent = String(SEED_WORKSPACE.milestones.length);
  document.getElementById('ms-completed').textContent = String(completedMs);
  document.getElementById('ms-behind').textContent = String(behindMs);

  SEED_WORKSPACE.milestones.forEach((ms) => {
    const tr = document.createElement('tr');
    const tdName = document.createElement('td');
    tdName.textContent = ms.name;
    tdName.style.fontWeight = '600';
    const tdDue = document.createElement('td');
    tdDue.textContent = ms.due;
    const tdDone = document.createElement('td');
    tdDone.textContent = ms.completed;
    const tdStatus = document.createElement('td');
    tdStatus.appendChild(makeStatusPill(ms.status));
    const tdProg = document.createElement('td');
    tdProg.appendChild(makeProgressCell(ms.progress));
    tr.append(tdName, tdDue, tdDone, tdStatus, tdProg);
    msTbody.appendChild(tr);

    [taskMsFilter, delivMsFilter, delivMsSelect].forEach((sel) => {
      if (!sel) return;
      const opt = document.createElement('option');
      opt.value = ms.id;
      opt.textContent = ms.name;
      sel.appendChild(opt);
    });
  });

  // Tasks render + search/filter
  const tasksTbody = document.getElementById('tasks-tbody');
  const taskSearch = document.getElementById('task-search-input');
  const taskStatusFilter = document.getElementById('task-status-filter');

  function renderTasks() {
    const q = (taskSearch?.value || '').trim().toLowerCase();
    const msVal = taskMsFilter?.value || 'all';
    const stVal = taskStatusFilter?.value || 'all';

    const filtered = SEED_WORKSPACE.tasks.filter((t) => {
      const matchMs = msVal === 'all' || t.milestoneId === msVal;
      const matchSt = stVal === 'all' || t.status === stVal;
      const matchQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.assignee.toLowerCase().includes(q) ||
        t.dependsOn.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q);
      return matchMs && matchSt && matchQ;
    });

    tasksTbody.innerHTML = '';
    if (filtered.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 5;
      td.textContent = 'Tiada task sepadan dengan carian atau tapisan.';
      td.style.textAlign = 'center';
      td.style.color = '#6e6778';
      tr.appendChild(td);
      tasksTbody.appendChild(tr);
      return;
    }

    filtered.forEach((t) => {
      const tr = document.createElement('tr');
      const tdTask = document.createElement('td');
      tdTask.textContent = t.name;
      tdTask.style.fontWeight = '600';
      const tdAssignee = document.createElement('td');
      tdAssignee.textContent = t.assignee;
      const tdStatus = document.createElement('td');
      tdStatus.appendChild(makeStatusPill(t.status));
      const tdProg = document.createElement('td');
      tdProg.appendChild(makeProgressCell(t.progress));
      const tdDep = document.createElement('td');
      tdDep.textContent = t.dependsOn;
      tr.append(tdTask, tdAssignee, tdStatus, tdProg, tdDep);
      tasksTbody.appendChild(tr);
    });
  }

  taskSearch?.addEventListener('input', renderTasks);
  taskMsFilter?.addEventListener('change', renderTasks);
  taskStatusFilter?.addEventListener('change', renderTasks);
  renderTasks();

  // Deliverables render + search + submit + delete
  const delivTbody = document.getElementById('deliverables-tbody');
  const delivSearch = document.getElementById('deliverable-search-input');

  function renderDeliverables() {
    const q = (delivSearch?.value || '').trim().toLowerCase();
    const msVal = delivMsFilter?.value || 'all';

    const filtered = deliverables.filter((d) => {
      const matchMs = msVal === 'all' || d.milestoneId === msVal;
      const matchQ =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.fileName.toLowerCase().includes(q) ||
        d.submittedBy.toLowerCase().includes(q);
      return matchMs && matchQ;
    });

    delivTbody.innerHTML = '';
    if (filtered.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 6;
      td.textContent = 'Tiada deliverable ditemui.';
      td.style.textAlign = 'center';
      td.style.color = '#6e6778';
      tr.appendChild(td);
      delivTbody.appendChild(tr);
      return;
    }

    filtered.forEach((d) => {
      const tr = document.createElement('tr');

      const tdName = document.createElement('td');
      tdName.textContent = d.name;
      tdName.style.fontWeight = '600';

      const tdMs = document.createElement('td');
      tdMs.textContent = d.milestoneId;

      const tdBy = document.createElement('td');
      tdBy.textContent = d.submittedBy;

      const tdFile = document.createElement('td');
      const link = document.createElement('a');
      link.className = 'file-link';
      link.href = d.fileUrl || '#';
      link.textContent = d.fileName;
      if (d.fileUrl) {
        link.target = '_blank';
        link.rel = 'noopener';
      } else {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          alert(`Fail: ${d.fileName} (preview akan disambung dari server nanti)`);
        });
      }
      tdFile.appendChild(link);

      const tdStatus = document.createElement('td');
      tdStatus.appendChild(makeStatusPill(d.status));

      const tdAction = document.createElement('td');
      tdAction.className = 'col-action';
      if (d.status !== 'approved') {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn-action-sm btn-delete';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => {
          if (!confirm(`Padam deliverable "${d.name}"?`)) return;
          deliverables = deliverables.filter((item) => item.id !== d.id);
          saveDeliverables(deliverables);
          renderDeliverables();
        });
        tdAction.appendChild(delBtn);
      } else {
        tdAction.textContent = '—';
        tdAction.style.color = '#9a93a6';
      }

      tr.append(tdName, tdMs, tdBy, tdFile, tdStatus, tdAction);
      delivTbody.appendChild(tr);
    });
  }

  delivSearch?.addEventListener('input', renderDeliverables);
  delivMsFilter?.addEventListener('change', renderDeliverables);
  renderDeliverables();

  // Risks render (read-only)
  const risksTbody = document.getElementById('risks-tbody');
  SEED_WORKSPACE.risks.forEach((r) => {
    const tr = document.createElement('tr');
    const tdId = document.createElement('td');
    tdId.textContent = r.id;
    tdId.style.fontWeight = '600';
    const tdDesc = document.createElement('td');
    tdDesc.textContent = r.description;
    const tdSev = document.createElement('td');
    tdSev.appendChild(makeStatusPill(r.severity.toLowerCase() === 'high' ? 'high' : 'pending', r.severity));
    const tdDate = document.createElement('td');
    tdDate.textContent = r.date;
    const tdMit = document.createElement('td');
    tdMit.textContent = r.mitigation;
    const tdSt = document.createElement('td');
    tdSt.appendChild(makeStatusPill(r.status));
    const tdUpd = document.createElement('td');
    tdUpd.textContent = r.lastUpdate;
    tr.append(tdId, tdDesc, tdSev, tdDate, tdMit, tdSt, tdUpd);
    risksTbody.appendChild(tr);
  });

  // Upload & Submit Deliverable Modal
  const dialog = document.getElementById('upload-dialog');
  const openBtn = document.getElementById('btn-open-upload');
  const cancelBtn = document.getElementById('btn-cancel-upload');
  const form = document.getElementById('deliverable-form');
  const errEl = document.getElementById('deliv-error');

  openBtn?.addEventListener('click', () => {
    if (errEl) errEl.textContent = '';
    form?.reset();
    dialog?.showModal();
  });

  cancelBtn?.addEventListener('click', () => dialog?.close());

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('deliv-name')?.value.trim() || '';
    const milestoneId = delivMsSelect?.value || 'M1';
    const fileInput = document.getElementById('deliv-file');
    const fileObj = fileInput?.files?.[0];
    const linkVal = document.getElementById('deliv-link')?.value.trim() || '';

    if (!name) {
      errEl.textContent = 'Sila masukkan nama deliverable.';
      return;
    }
    if (!fileObj && !linkVal) {
      errEl.textContent = 'Sila pilih fail untuk dimuat naik atau masukkan nama fail/pautan.';
      return;
    }

    const newItem = {
      id: `D-${String(Date.now()).slice(-4)}`,
      name,
      milestoneId,
      submittedBy: currentUserName,
      fileName: fileObj ? fileObj.name : linkVal,
      fileUrl: fileObj ? URL.createObjectURL(fileObj) : '',
      status: 'pending'
    };

    deliverables.unshift(newItem);
    saveDeliverables(deliverables);
    renderDeliverables();
    dialog?.close();
  });
});
