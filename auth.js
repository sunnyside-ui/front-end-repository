// ── Auth helpers ──
const USERS_KEY   = 'aiChatUsers';
const SESSION_KEY = 'aiChatSession';

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '{}'); }
  catch { return {}; }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function setSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ email: user.email, name: user.name }));
}

// ── Seed default admin account ──
(function seedAdmin() {
  const users = getUsers();
  if (!users['admin@gmail.com']) {
    users['admin@gmail.com'] = { email: 'admin@gmail.com', name: 'Admin', password: '123456' };
    saveUsers(users);
  }
})();

// Redirect to chat if already logged in
(function checkSession() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (s && s.email) window.location.href = 'chat.html';
  } catch { /* not logged in */ }
})();

// ── Tab switching ──
const tabSignIn  = document.getElementById('tabSignIn');
const tabSignUp  = document.getElementById('tabSignUp');
const formSignIn = document.getElementById('formSignIn');
const formSignUp = document.getElementById('formSignUp');
const authError  = document.getElementById('authError');

function switchTab(tab) {
  authError.textContent = '';
  authError.classList.remove('visible');
  if (tab === 'signin') {
    tabSignIn.classList.add('active');
    tabSignUp.classList.remove('active');
    formSignIn.classList.remove('hidden');
    formSignUp.classList.add('hidden');
  } else {
    tabSignUp.classList.add('active');
    tabSignIn.classList.remove('active');
    formSignUp.classList.remove('hidden');
    formSignIn.classList.add('hidden');
  }
}

tabSignIn.addEventListener('click', () => switchTab('signin'));
tabSignUp.addEventListener('click', () => switchTab('signup'));

// ── Show error ──
function showError(msg) {
  authError.textContent = msg;
  authError.classList.add('visible');
}

// ── Password visibility toggles ──
document.querySelectorAll('.toggle-pw').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.getElementById(btn.dataset.target);
    target.type  = target.type === 'password' ? 'text' : 'password';
    btn.style.opacity = target.type === 'text' ? '1' : '0.5';
  });
});

// ── Sign In ──
formSignIn.addEventListener('submit', (e) => {
  e.preventDefault();
  const email    = document.getElementById('signinEmail').value.trim().toLowerCase();
  const password = document.getElementById('signinPassword').value;

  if (!email || !password) return showError('Please fill in all fields.');

  const users = getUsers();
  const user  = users[email];

  if (!user)                     return showError('No account found with that email.');
  if (user.password !== password) return showError('Incorrect password.');

  setSession(user);
  window.location.href = 'chat.html';
});

// ── Sign Up ──
formSignUp.addEventListener('submit', (e) => {
  e.preventDefault();
  const name     = document.getElementById('signupName').value.trim();
  const email    = document.getElementById('signupEmail').value.trim().toLowerCase();
  const password = document.getElementById('signupPassword').value;
  const confirm  = document.getElementById('signupConfirm').value;

  if (!name || !email || !password || !confirm)
    return showError('Please fill in all fields.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return showError('Please enter a valid email address.');
  if (password.length < 6)
    return showError('Password must be at least 6 characters.');
  if (password !== confirm)
    return showError('Passwords do not match.');

  const users = getUsers();
  if (users[email]) return showError('An account with that email already exists.');

  users[email] = { email, name, password };
  saveUsers(users);
  setSession(users[email]);
  window.location.href = 'chat.html';
});

// ── Forgot password placeholder ──
document.getElementById('forgotLink').addEventListener('click', (e) => {
  e.preventDefault();
  showError('Password reset is not available in this demo.');
});
