// ── API BASE ─────────────────────────────────────────────────────────────
const BASE = 'https://api.freeapi.app/api/v1/users';

// ── HELPERS ──────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);

function showView(id) {
  ['viewLogin', 'viewRegister', 'viewDashboard'].forEach(v => {
    const el = $(v);
    el.style.display = v === id ? '' : 'none';
  });
}

function showToast(msg, duration = 3000) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}

function setLoading(btnId, spinnerId, loading) {
  const btn = $(btnId);
  const sp  = $(spinnerId);
  btn.disabled = loading;
  sp.classList.toggle('active', loading);
}

function showAlert(id, message, type = 'error') {
  const el = $(id);
  el.className = `alert ${type}`;
  el.textContent = message;
  el.style.display = 'flex';
}

function hideAlert(id) {
  const el = $(id);
  el.style.display = 'none';
  el.textContent   = '';
}

function setFieldError(inputId, errId, msg) {
  const input = $(inputId);
  const err   = $(errId);
  if (msg) {
    input?.closest('.input-wrap')?.classList.add('error');
    err.textContent = msg;
  } else {
    input?.closest('.input-wrap')?.classList.remove('error');
    err.textContent = '';
  }
}

function clearFieldErrors(pairs) {
  pairs.forEach(([inputId, errId]) => setFieldError(inputId, errId, ''));
}

// ── API CALLS ─────────────────────────────────────────────────────────────
async function apiCall(method, endpoint, body = null) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };
  
  // Attach token if available
  const token = localStorage.getItem('accessToken');
  if (token) {
    opts.headers['Authorization'] = `Bearer ${token}`;
  }

  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${BASE}${endpoint}`, opts);
  const json = await res.json();

  if (!res.ok) {
    // FreeAPI returns error in json.message
    throw new Error(json.message || `HTTP ${res.status}`);
  }
  return json;
}

// ── AUTH ACTIONS ──────────────────────────────────────────────────────────
async function login(username, password) {
  const response = await apiCall('POST', '/login', { username, password });
  if (response && response.data && response.data.accessToken) {
    localStorage.setItem('accessToken', response.data.accessToken);
  }
  return response;
}

async function register(email, password, role, username) {
  return apiCall('POST', '/register', { email, password, role, username });
}

async function logout() {
  try {
    await apiCall('POST', '/logout');
  } finally {
    localStorage.removeItem('accessToken');
  }
}

async function getCurrentUser() {
  return apiCall('GET', '/current-user');
}

// ── DASHBOARD ──────────────────────────────────────────────────────────────
async function loadDashboard() {
  showView('viewDashboard');
  $('dashLoading').style.display  = '';
  $('dashContent').style.display  = 'none';
  $('dashError').style.display    = 'none';

  try {
    const res  = await getCurrentUser();
    const user = res.data;

    // Avatar letter
    $('profileAvatar').textContent = (user.username || user.email || 'U')[0].toUpperCase();

    // Info
    $('profileName').textContent    = user.username || 'Unknown';
    $('profileEmail').textContent   = user.email    || '—';

    const roleEl = $('profileRole');
    roleEl.textContent = user.role || 'USER';
    roleEl.className   = `role-badge ${(user.role || '').toLowerCase() === 'admin' ? 'admin' : 'user'}`;

    $('profileCreated').textContent = user.createdAt
      ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
      : '—';

    $('profileVerified').textContent = user.isEmailVerified ? '✅ Verified' : '❌ Not Verified';
    $('profileId').textContent       = user._id || user.id || '—';

    // Raw JSON
    $('rawJson').textContent = JSON.stringify(user, null, 2);

    $('dashLoading').style.display = 'none';
    $('dashContent').style.display = '';

  } catch (err) {
    $('dashLoading').style.display  = 'none';
    $('dashError').style.display    = '';
    $('dashErrorMsg').textContent   = err.message || 'Failed to load profile.';
  }
}

// ── PASSWORD STRENGTH ─────────────────────────────────────────────────────
function calcStrength(pw) {
  let score = 0;
  if (pw.length >= 8)  score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

function updateStrength(pw) {
  const wrap = $('pwStrengthWrap');
  const bar  = $('pwBar');
  const lbl  = $('pwLabel');

  if (!pw) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'flex';

  const score = calcStrength(pw);
  const data = [
    { label: 'Weak',   color: '#ef4444', width: '25%' },
    { label: 'Fair',   color: '#f97316', width: '50%' },
    { label: 'Good',   color: '#eab308', width: '75%' },
    { label: 'Strong', color: '#22c55e', width: '100%' },
  ][Math.max(0, score - 1)] || { label: 'Weak', color: '#ef4444', width: '25%' };

  bar.style.width      = data.width;
  bar.style.background = data.color;
  lbl.textContent      = data.label;
  lbl.style.color      = data.color;
}

// ── FORM VALIDATION ───────────────────────────────────────────────────────
function validateLogin() {
  let valid = true;
  const username = $('loginUsername').value.trim();
  const password = $('loginPassword').value;

  clearFieldErrors([['loginUsername','loginUsernameErr'],['loginPassword','loginPasswordErr']]);

  if (!username) { setFieldError('loginUsername', 'loginUsernameErr', 'Username is required.'); valid = false; }
  if (!password) { setFieldError('loginPassword', 'loginPasswordErr', 'Password is required.'); valid = false; }

  return valid;
}

function validateRegister() {
  let valid = true;
  const username = $('regUsername').value.trim();
  const email    = $('regEmail').value.trim();
  const password = $('regPassword').value;

  clearFieldErrors([
    ['regUsername','regUsernameErr'],
    ['regEmail','regEmailErr'],
    ['regPassword','regPasswordErr'],
  ]);

  if (!username || username.length < 3) { setFieldError('regUsername', 'regUsernameErr', 'Min 3 characters.'); valid = false; }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setFieldError('regEmail', 'regEmailErr', 'Valid email required.'); valid = false; }
  if (!password || password.length < 6) { setFieldError('regPassword', 'regPasswordErr', 'Min 6 characters.'); valid = false; }

  return valid;
}

// ── EVENT HANDLERS ────────────────────────────────────────────────────────
async function handleLogin(e) {
  e.preventDefault();
  hideAlert('loginAlert');
  if (!validateLogin()) return;

  const username = $('loginUsername').value.trim();
  const password = $('loginPassword').value;

  setLoading('loginBtn', 'loginSpinner', true);
  try {
    await login(username, password);
    showToast('✅ Logged in successfully!');
    loadDashboard();
  } catch (err) {
    showAlert('loginAlert', err.message, 'error');
  } finally {
    setLoading('loginBtn', 'loginSpinner', false);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  hideAlert('registerAlert');
  if (!validateRegister()) return;

  const username = $('regUsername').value.trim();
  const email    = $('regEmail').value.trim();
  const password = $('regPassword').value;
  const role     = $('regRole').value;

  setLoading('registerBtn', 'registerSpinner', true);
  try {
    await register(email, password, role, username);
    showAlert('registerAlert', 'Account created! Signing you in…', 'success');
    // Auto-login after register
    setTimeout(async () => {
      try {
        await login(username, password);
        showToast('✅ Welcome aboard!');
        loadDashboard();
      } catch {
        // If auto-login fails, redirect to login view
        showView('viewLogin');
        showAlert('loginAlert', 'Account created! Please log in.', 'success');
      }
    }, 1200);
  } catch (err) {
    showAlert('registerAlert', err.message, 'error');
  } finally {
    setLoading('registerBtn', 'registerSpinner', false);
  }
}

async function handleLogout() {
  const btn = $('logoutBtn');
  const sp  = $('logoutSpinner');
  btn.disabled = true;
  sp.classList.add('active');

  try {
    await logout();
    showToast('👋 Signed out. See you soon!');
    // Clear forms
    $('loginForm').reset();
    $('registerForm').reset();
    updateStrength(''); // reset password strength bar
    hideAlert('loginAlert');
    showView('viewLogin');
  } catch {
    // Even if API fails, redirect to login
    showView('viewLogin');
  } finally {
    btn.disabled = false;
    sp.classList.remove('active');
  }
}

// ── TOGGLE PASSWORD VISIBILITY ────────────────────────────────────────────
function togglePw(inputId, btnId) {
  const input = $(inputId);
  const btn   = $(btnId);
  if (input.type === 'password') {
    input.type  = 'text';
    btn.textContent = '🙈';
  } else {
    input.type  = 'password';
    btn.textContent = '👁';
  }
}

// ── INIT ──────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // Navigation
  $('goToRegister').addEventListener('click', () => { hideAlert('loginAlert'); showView('viewRegister'); });
  $('goToLogin').addEventListener('click', () => {
    hideAlert('registerAlert');
    // Reset strength bar when leaving register
    updateStrength('');
    showView('viewLogin');
  });

  // Forms
  $('loginForm').addEventListener('submit',    handleLogin);
  $('registerForm').addEventListener('submit', handleRegister);

  // Logout
  $('logoutBtn').addEventListener('click', handleLogout);

  // Retry profile
  $('retryProfile').addEventListener('click', loadDashboard);

  // Password visibility toggles
  $('toggleLoginPw').addEventListener('click', () => togglePw('loginPassword', 'toggleLoginPw'));
  $('toggleRegPw').addEventListener('click',   () => togglePw('regPassword',   'toggleRegPw'));

  // Password strength
  $('regPassword').addEventListener('input', e => updateStrength(e.target.value));

  // Clear field error on input
  ['loginUsername','loginPassword'].forEach(id => {
    $(id).addEventListener('input', () => {
      $(id).closest('.input-wrap')?.classList.remove('error');
    });
  });
  ['regUsername','regEmail','regPassword'].forEach(id => {
    $(id).addEventListener('input', () => {
      $(id).closest('.input-wrap')?.classList.remove('error');
    });
  });

  // Raw JSON toggle
  $('rawToggle').addEventListener('click', () => {
    const raw = $('rawJson');
    const shown = raw.style.display !== 'none';
    raw.style.display  = shown ? 'none' : '';
    $('rawToggle').textContent = shown ? '{ } View Raw Response' : '{ } Hide Raw Response';
  });

  // Check if already logged in on page load
  (async () => {
    try {
      await getCurrentUser();
      loadDashboard();
    } catch {
      showView('viewLogin');
    }
  })();
});
