const loginForm = document.querySelector('.auth-form');

if (loginForm) {
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const identifierInput = loginForm.querySelector('input[type="text"]');
    if (identifierInput && identifierInput.value.trim()) {
      sessionStorage.setItem('moalog_user', identifierInput.value.trim());
    }

    window.location.href = 'pfp_freshgrad.html';
  });
}
