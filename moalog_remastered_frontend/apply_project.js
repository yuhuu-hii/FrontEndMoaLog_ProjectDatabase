const PROJECT_POSITIONS_MAP = {
  'proj-1': {
    title: 'PROJECT TEST DATABASE',
    positions: [
      { id: 'frontend', label: 'Frontend Developer', slots: '2 spots vacant', available: true },
      { id: 'qa', label: 'QA & Documentation', slots: '1/3 filled', available: true },
      { id: 'backend', label: 'Backend Engineer', slots: 'FULL', available: false }
    ]
  },
  'proj-2': {
    title: 'MOALOG UI REVAMP',
    positions: [
      { id: 'uiux', label: 'UI/UX Designer', slots: '1 spot vacant', available: true },
      { id: 'frontend', label: 'Frontend Developer', slots: '2 spots vacant', available: true }
    ]
  }
};

function getProjectId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id') || localStorage.getItem('moalog_selected_project_id') || 'proj-1';
}

function countWords(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

document.addEventListener('DOMContentLoaded', () => {
  // Avatar navbar jika ada
  const savedAvatar = localStorage.getItem('moalog_avatar');
  const navAvatar = document.getElementById('nav-avatar-box');
  if (savedAvatar && navAvatar) {
    navAvatar.innerHTML = `<img src="${savedAvatar}" alt="User Menu" />`;
  }

  const projectId = getProjectId();
  const projectInfo = PROJECT_POSITIONS_MAP[projectId] || PROJECT_POSITIONS_MAP['proj-1'];

  const contextEl = document.getElementById('project-context');
  if (contextEl) contextEl.textContent = `Applying for: ${projectInfo.title}`;

  const backLink = document.getElementById('btn-back-details');
  if (backLink) backLink.href = `project-details.html?id=${encodeURIComponent(projectId)}`;

  // Auto-fill profil Fresh Grad jika ada dalam localStorage
  const nameInput = document.getElementById('applicant-name');
  const phoneInput = document.getElementById('applicant-phone');
  const emailInput = document.getElementById('applicant-email');

  if (nameInput && !nameInput.value) {
    nameInput.value = localStorage.getItem('moalog_fullName') || 'dhia';
  }
  if (phoneInput && !phoneInput.value) {
    phoneInput.value = localStorage.getItem('moalog_phone') || '123456789';
  }
  if (emailInput && !emailInput.value) {
    emailInput.value = localStorage.getItem('moalog_email') || 'dhia@example.com';
  }

  // Isi pilihan Position yang ditawarkan projek
  const positionSelect = document.getElementById('position-select');
  const slotHint = document.getElementById('position-slot-hint');

  if (positionSelect) {
    positionSelect.innerHTML = '';
    projectInfo.positions.forEach((pos) => {
      const opt = document.createElement('option');
      opt.value = pos.label;
      opt.textContent = pos.available
        ? `${pos.label} (${pos.slots})`
        : `${pos.label} (FULL)`;
      opt.disabled = !pos.available;
      positionSelect.appendChild(opt);
    });

    const updateHint = () => {
      const chosen = projectInfo.positions.find((p) => p.label === positionSelect.value);
      if (slotHint && chosen) slotHint.textContent = chosen.slots;
    };
    updateHint();
    positionSelect.addEventListener('change', updateHint);
  }

  // Kiraan 350 patah perkataan
  const reasonInput = document.getElementById('reason-input');
  const wordCounter = document.getElementById('word-counter');
  const MAX_WORDS = 350;

  const updateWordCounter = () => {
    const words = countWords(reasonInput?.value || '');
    if (!wordCounter) return;
    wordCounter.textContent = `${words} / ${MAX_WORDS} words`;
    wordCounter.classList.toggle('is-over', words > MAX_WORDS);
  };

  reasonInput?.addEventListener('input', updateWordCounter);
  updateWordCounter();

  // Resume upload & preview
  const resumeInput = document.getElementById('resume-file');
  const resumeFilename = document.getElementById('resume-filename');
  const viewResumeBtn = document.getElementById('btn-view-resume');
  let uploadedResumeUrl = '';

  resumeInput?.addEventListener('change', () => {
    const file = resumeInput.files?.[0];
    if (!file) return;
    if (resumeFilename) resumeFilename.textContent = file.name;
    if (uploadedResumeUrl) URL.revokeObjectURL(uploadedResumeUrl);
    uploadedResumeUrl = URL.createObjectURL(file);
  });

  viewResumeBtn?.addEventListener('click', () => {
    if (uploadedResumeUrl) {
      window.open(uploadedResumeUrl, '_blank', 'noopener');
    } else {
      alert(`Preview resume: ${resumeFilename?.textContent || 'Auto_fill-in_resume.pdf'}`);
    }
  });

  // Submit permohonan
  const form = document.getElementById('application-form');
  const feedback = document.getElementById('form-feedback');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const words = countWords(reasonInput?.value || '');
    const agreeContribute = document.getElementById('agree-contribute')?.checked;
    const agreeRoles = document.getElementById('agree-roles')?.checked;

    if (!positionSelect?.value) {
      if (feedback) feedback.textContent = 'Sila pilih position yang masih kosong.';
      return;
    }
    if (words === 0 || words > MAX_WORDS) {
      if (feedback) {
        feedback.textContent = `Reason to Apply mesti antara 1 hingga ${MAX_WORDS} patah perkataan.`;
      }
      return;
    }
    if (!agreeContribute || !agreeRoles) {
      if (feedback) feedback.textContent = 'Sila tanda kedua-dua kotak persetujuan.';
      return;
    }

    const countryCode = document.getElementById('country-code')?.value || '+60';
    const applicationRecord = {
      projectId,
      project: projectInfo.title,
      role: positionSelect.value,
      applicantName: nameInput?.value.trim() || '',
      phone: `${countryCode} ${phoneInput?.value.trim() || ''}`,
      email: emailInput?.value.trim() || '',
      reason: reasonInput?.value.trim() || '',
      resume: resumeFilename?.textContent || 'Auto_fill-in_resume.pdf',
      status: 'pending',
      label: 'Pending',
      submittedAt: new Date().toISOString()
    };

    try {
      const existingApps = JSON.parse(localStorage.getItem('moalog_dashboard_applications') || '[]');
      existingApps.unshift(applicationRecord);
      localStorage.setItem('moalog_dashboard_applications', JSON.stringify(existingApps));
      localStorage.setItem(`moalog_applied_${projectId}`, 'true');
    } catch (err) {
      // abaikan ralat storan
    }

    if (feedback) {
      feedback.textContent = `Permohonan untuk "${applicationRecord.role}" berjaya dihantar! Mengalih ke Dashboard...`;
    }

    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 900);
  });
});
