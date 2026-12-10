const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^(09|\+639)\d{9}$/;

const statusBox = document.getElementById('status');
const statusText = document.getElementById('statusText');
const statusLink = document.getElementById('statusLink');

function val(id) {
  return document.getElementById(id).value;
}

// show or clear the error under a field
function showError(inputId, message) {
  const input = document.getElementById(inputId);
  document.getElementById(inputId + 'Error').textContent = message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

// collects the checks and remembers the first field with a problem
function makeChecker() {
  let firstBad = null;
  return {
    check: function (ok, inputId, message) {
      showError(inputId, ok ? '' : message);
      if (!ok && !firstBad) firstBad = document.getElementById(inputId);
    },
    first: function () { return firstBad; }
  };
}

function showStatus(message, showLink) {
  statusText.textContent = message;
  statusLink.hidden = !showLink;
  statusBox.hidden = false;
}

// remove an error when the person edits the field
function clearOnEdit(e) {
  const t = e.target;
  if (t.id && t.getAttribute('aria-invalid') === 'true') showError(t.id, '');
}

// show and hide password
document.querySelectorAll('.pw__btn').forEach(function (btn) {
  btn.addEventListener('click', function () {
    const input = document.getElementById(btn.dataset.target);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.textContent = show ? 'Hide' : 'Show';
    btn.setAttribute('aria-label', (show ? 'Hide' : 'Show') + ' password');
  });
});

// ---------- login ----------
const loginForm = document.getElementById('loginForm');

if (loginForm) {
  loginForm.addEventListener('input', clearOnEdit);

  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const c = makeChecker();

    c.check(EMAIL_PATTERN.test(val('loginEmail').trim()), 'loginEmail', 'Please enter a valid email address.');
    c.check(val('loginPassword').length > 0, 'loginPassword', 'Please enter your password.');

    if (c.first()) {
      statusBox.hidden = true;
      c.first().focus();
      return;
    }

    // nothing is checked or saved, "remember me" does nothing yet
    document.getElementById('loginPassword').value = '';
    showStatus('Demo only: login is not connected yet, so nothing was checked or saved.', true);
  });

  document.getElementById('forgotBtn').addEventListener('click', function () {
    showStatus('Password reset will work once the website is connected to its backend.', false);
  });
}

// ---------- register ----------
const registerForm = document.getElementById('registerForm');

if (registerForm) {
  registerForm.addEventListener('input', clearOnEdit);

  registerForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const c = makeChecker();
    const phone = val('regPhone').replace(/[\s-]/g, '');
    const password = val('regPassword');

    c.check(val('regName').trim().split(/\s+/).length >= 2, 'regName', 'Please enter your first and last name.');
    c.check(EMAIL_PATTERN.test(val('regEmail').trim()), 'regEmail', 'Please enter a valid email address.');
    c.check(PHONE_PATTERN.test(phone), 'regPhone', 'Enter a mobile number like 09123456789.');
    c.check(password.length >= 8, 'regPassword', 'Use at least 8 characters.');
    c.check(
      val('regConfirm').length > 0 && val('regConfirm') === password,
      'regConfirm', 'Passwords do not match.'
    );

    if (c.first()) {
      statusBox.hidden = true;
      c.first().focus();
      return;
    }

    // nothing is created or saved
    registerForm.reset();
    showStatus('Demo only: no account was created. Registration will work once the website is connected to its backend.', true);
  });
}