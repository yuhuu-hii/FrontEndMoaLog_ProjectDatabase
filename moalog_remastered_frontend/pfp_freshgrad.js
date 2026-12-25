document.addEventListener('DOMContentLoaded', () => {
  const savedName = localStorage.getItem('moalog_fullName');
  const savedEmail = localStorage.getItem('moalog_email');
  const savedPhone = localStorage.getItem('moalog_phone');
  const savedLinkedin = localStorage.getItem('moalog_linkedin');
  const savedAvatar = localStorage.getItem('moalog_avatar');
  const savedDescription = localStorage.getItem('moalog_description');
  const aboutEl = document.getElementById('display-about');
  const skillsContainer = document.getElementById('display-skills');

  if (skillsContainer) {
  let savedSkills = [];

  try {
    savedSkills = JSON.parse(localStorage.getItem('moalog_skills') || '[]');
  } catch (err) {
    savedSkills = [];
  }

  skillsContainer.innerHTML = '';

  if (!Array.isArray(savedSkills) || savedSkills.length === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.className = 'skills-empty';
    emptyMsg.textContent = 'No skills selected yet.';
    skillsContainer.appendChild(emptyMsg);
  } else {
    savedSkills.forEach((skill) => {
      const card = document.createElement('div');
      card.className = 'skill-card';

      const label = document.createElement('span');
      label.className = 'skill-name';
      label.textContent = skill;

      card.appendChild(label);
      skillsContainer.appendChild(card);
    });
  }
}

  if (savedDescription && aboutEl) {
    aboutEl.textContent = savedDescription;
  }

  if (savedName) {
    document.getElementById('display-name').textContent = savedName;
  }
  if (savedEmail) {
    document.getElementById('display-email').textContent = savedEmail;
  }
  if (savedPhone) {
    document.getElementById('display-phone').textContent = savedPhone;
  }
  if (savedLinkedin) {
    document.getElementById('display-linkedin').textContent = savedLinkedin;
  }
  if (savedAvatar) {
    const avatarBox = document.getElementById('profile-avatar-box');
    if (avatarBox) {
      avatarBox.innerHTML = `<img src="${savedAvatar}" alt="Profile Picture" />`;
    }
  }
});
