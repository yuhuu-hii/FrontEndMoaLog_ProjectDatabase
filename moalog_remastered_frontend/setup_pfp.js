// Toggleable Skill Pills
document.querySelectorAll('.skill-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    const isPressed = pill.getAttribute('aria-pressed') === 'true';
    pill.setAttribute('aria-pressed', String(!isPressed));
  });
});

// Resume File Name (opsional: simpan nama fail ke localStorage)
const DB_NAME = 'moalog_db';
const STORE_NAME = 'files';

function openMoaLogDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore(STORE_NAME);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveResumeToDB(file) {
  const db = await openMoaLogDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(file, 'resume_file');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

const resumeInput = document.getElementById('resume-file');
if (resumeInput) {
  resumeInput.addEventListener('change', async () => {
    const file = resumeInput.files && resumeInput.files[0];
    if (!file) return;

    localStorage.setItem('moalog_resumeName', file.name);
    try {
      await saveResumeToDB(file);
    } catch (err) {
      console.error('Gagal simpan resume ke IndexedDB:', err);
    }
  });
}

// Profile Picture Live Preview + Simpan ke localStorage
const avatarInput = document.getElementById('avatar-file');
const avatarBox = document.getElementById('avatar-preview-box');
const avatarSvg = document.getElementById('avatar-placeholder-svg');

if (avatarInput && avatarBox) {
  avatarInput.addEventListener('change', () => {
    const file = avatarInput.files && avatarInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageDataUrl = e.target.result;
      localStorage.setItem('moalog_avatar', imageDataUrl);

      let img = avatarBox.querySelector('img');
      if (!img) {
        img = document.createElement('img');
        img.alt = 'Profile Picture Preview';
        avatarBox.insertBefore(img, avatarInput);
      }
      img.src = imageDataUrl;
      if (avatarSvg) avatarSvg.style.display = 'none';
    };
    reader.readAsDataURL(file);
  });
}

// Simpan data borang & navigate ke role.html bila tekan Done
const profileForm = document.querySelector('.profile-form');
if (profileForm) {
  profileForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const fullName = document.getElementById('full-name')?.value.trim() || '';
    const academicBg = document.getElementById('academic-bg')?.value.trim() || '';
    const description = document.getElementById('profile-desc')?.value.trim() || '';
    const phone = document.getElementById('phone-number')?.value.trim() || '';
    const linkedin = document.querySelector('input[name="linkedin"]')?.value.trim() || '';

    const selectedSkills = Array.from(
      document.querySelectorAll('.skill-pill[aria-pressed="true"]')
    ).map((btn) => btn.textContent.trim());

    localStorage.setItem('moalog_fullName', fullName);
    localStorage.setItem('moalog_academicBg', academicBg);
    localStorage.setItem('moalog_description', description);
    localStorage.setItem('moalog_phone', phone);
    localStorage.setItem('moalog_linkedin', linkedin);
    localStorage.setItem('moalog_skills', JSON.stringify(selectedSkills));

    window.location.href = 'role.html';
  });
}

