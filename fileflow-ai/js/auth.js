'use strict';
let currentMode = 'signin';

function init_auth() {
  // Read URL params
  const params = new URLSearchParams(location.search);
  const mode = params.get('mode') || 'signin';
  setMode(mode);

  // Password strength
  document.getElementById('su-pass')?.addEventListener('input', checkStrength);
}

/* ── Mode switching ──────────────────────────────────────── */
window.setMode = function(mode) {
  currentMode = mode;
  const signin  = document.getElementById('form-signin');
  const signup  = document.getElementById('form-signup');
  const tabSI   = document.getElementById('tab-signin');
  const tabSU   = document.getElementById('tab-signup');
  const switchTxt = document.getElementById('auth-switch-text');
  const switchBtn = document.getElementById('auth-switch-btn');

  if (mode === 'signup') {
    signin?.classList.add('hidden');    signup?.classList.remove('hidden');
    tabSI?.classList.remove('active'); tabSU?.classList.add('active');
    if (switchTxt) switchTxt.textContent = 'Already have an account?';
    if (switchBtn) switchBtn.textContent = 'Sign in →';
  } else {
    signup?.classList.add('hidden');   signin?.classList.remove('hidden');
    tabSU?.classList.remove('active');  tabSI?.classList.add('active');
    if (switchTxt) switchTxt.textContent = 'Don\'t have an account?';
    if (switchBtn) switchBtn.textContent = 'Sign up free →';
  }
};

window.toggleMode = () => setMode(currentMode === 'signin' ? 'signup' : 'signin');

/* ── Sign In ─────────────────────────────────────────────── */
window.handleSignIn = function(e) {
  e.preventDefault();
  const email = document.getElementById('si-email').value.trim();
  const pass  = document.getElementById('si-pass').value;
  const errEl = document.getElementById('signin-error');
  const btn   = document.getElementById('signin-btn');

  errEl.classList.add('hidden');
  btn.textContent = 'Signing in…'; btn.disabled = true;

  setTimeout(() => {
    if (!email || !pass) {
      showAuthError('signin', 'Please fill in all fields.');
      btn.textContent = 'Sign In to FileFlow'; btn.disabled = false; return;
    }
    // Demo: accept any credentials
    const user = Store.get('user', {});
    Store.set('user', { ...user, email, name: user.name || 'Alex Morgan', loggedIn: true });
    Toast.success('Welcome back! Redirecting…');
    setTimeout(() => location.href = 'dashboard.html', 1000);
  }, 1200);
};

/* ── Sign Up ─────────────────────────────────────────────── */
window.handleSignUp = function(e) {
  e.preventDefault();
  const fname  = document.getElementById('su-fname').value.trim();
  const lname  = document.getElementById('su-lname').value.trim();
  const email  = document.getElementById('su-email').value.trim();
  const pass   = document.getElementById('su-pass').value;
  const agree  = document.getElementById('su-agree').checked;
  const btn    = document.getElementById('signup-btn');

  if (!agree) { showAuthError('signup', 'You must agree to the Terms and Privacy Policy.'); return; }
  if (pass.length < 8) { showAuthError('signup', 'Password must be at least 8 characters.'); return; }

  btn.textContent = 'Creating account…'; btn.disabled = true;

  setTimeout(() => {
    Store.set('user', { name: `${fname} ${lname}`, email, plan: 'Free', joined: new Date().toISOString(), storage_used: 0, storage_total: 5, loggedIn: true });
    Store.del('seeded'); Store.seed();
    Toast.success('Account created! Welcome to FileFlow 🎉');
    setTimeout(() => location.href = 'dashboard.html', 1200);
  }, 1400);
};

/* ── Social login simulation ─────────────────────────────── */
window.socialLogin = function(provider) {
  const forms   = [document.getElementById('form-signin'), document.getElementById('form-signup')];
  const loading = document.getElementById('social-loading');
  const msg     = document.getElementById('social-msg');

  forms.forEach(f => f?.classList.add('hidden'));
  loading?.classList.remove('hidden');
  if (msg) msg.textContent = `Connecting to ${provider === 'google' ? 'Google' : 'GitHub'}…`;

  setTimeout(() => {
    Store.set('user', { name: provider === 'google' ? 'Alex Morgan' : 'dev_user', email: `user@${provider}.com`, plan: 'Pro', joined: new Date().toISOString(), storage_used: 2.4, storage_total: 50, loggedIn: true });
    Store.del('seeded'); Store.seed();
    Toast.success(`Signed in with ${provider}!`);
    setTimeout(() => location.href = 'dashboard.html', 800);
  }, 2000);
};

/* ── Password visibility ─────────────────────────────────── */
window.togglePass = function(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
  btn.textContent = input.type === 'password' ? '👁' : '🙈';
};

/* ── Password strength ───────────────────────────────────── */
function checkStrength() {
  const val  = document.getElementById('su-pass')?.value || '';
  const bar  = document.getElementById('pw-bar');
  const lbl  = document.getElementById('pw-label');
  let score  = 0;
  if (val.length >= 8)  score++;
  if (/[A-Z]/.test(val)) score++;
  if (/[0-9]/.test(val)) score++;
  if (/[^a-zA-Z0-9]/.test(val)) score++;

  const levels = [
    { w:'0%',   bg:'transparent', text:'' },
    { w:'25%',  bg:'#ef4444',     text:'Weak' },
    { w:'50%',  bg:'#f97316',     text:'Fair' },
    { w:'75%',  bg:'#eab308',     text:'Good' },
    { w:'100%', bg:'#22c55e',     text:'Strong 🎉' },
  ];
  const level = levels[Math.min(score, 4)];
  if (bar) { bar.style.width = level.w; bar.style.background = level.bg; }
  if (lbl) { lbl.textContent = level.text; lbl.style.color = level.bg; }
}

/* ── Error display ───────────────────────────────────────── */
function showAuthError(form, msg) {
  const el = document.getElementById(`${form}-error`);
  if (el) { el.textContent = msg; el.classList.remove('hidden'); }
  const btn = document.getElementById(`${form}-btn`);
  if (btn) { btn.textContent = form === 'signin' ? 'Sign In to FileFlow' : 'Create Free Account'; btn.disabled = false; }
}
