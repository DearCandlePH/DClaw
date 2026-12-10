// package names and prices (used in the summary)
const PACKAGES = {
  'tiny-treat':   { name: 'Tiny Treat',   price: '₱2,500' },
  'sweet-treat':  { name: 'Sweet Treat',  price: '₱3,500' },
  'party-treat':  { name: 'Party Treat',  price: '₱4,500' },
  'little-treat': { name: 'Little Treat', price: '₱2,000' }
};

// sample unavailable dates, counted in days from today
// later this list will come from the database
const UNAVAILABLE_DAYS = [2, 3, 8, 9, 15, 16, 22, 29, 30, 44];

const MONTHS_AHEAD = 11;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// accepts "Puerto Princesa", "Pto Princesa", "Pto. Princesa"
const PUERTO_PRINCESA = /(puerto|pto\.?)\s*princesa/i;

// page elements
const form = document.getElementById('bookingForm');
const panel = document.getElementById('successPanel');
const summaryEl = document.getElementById('summary');
const calGrid = document.getElementById('calGrid');
const calTitle = document.getElementById('calTitle');
const calPrev = document.getElementById('calPrev');
const calNext = document.getElementById('calNext');
const dateInput = document.getElementById('eventDate');
const dateText = document.getElementById('dateText');
const timeSelect = document.getElementById('eventTime');

function el(id) {
  return document.getElementById(id);
}

// ---------- preselect the package from the link ----------
// example: booking.html?package=sweet-treat
const wanted = new URLSearchParams(location.search).get('package');
if (wanted && PACKAGES[wanted]) {
  const radio = form.querySelector('input[name="package"][value="' + wanted + '"]');
  if (radio) radio.checked = true;
}

// ---------- date helpers ----------
function toKey(date) {
  return date.getFullYear() + '-' +
    String(date.getMonth() + 1).padStart(2, '0') + '-' +
    String(date.getDate()).padStart(2, '0');
}

function keyToDate(key) {
  const p = key.split('-');
  return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
}

function longDate(date) {
  return date.toLocaleDateString('en-PH', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}

const today = new Date();
today.setHours(0, 0, 0, 0);

// turn the sample offsets into real dates
const unavailable = new Set(UNAVAILABLE_DAYS.map(function (n) {
  const d = new Date(today);
  d.setDate(d.getDate() + n);
  return toKey(d);
}));

let viewYear = today.getFullYear();
let viewMonth = today.getMonth();
let selected = '';

// ---------- calendar ----------
function drawCalendar() {
  calTitle.textContent = new Date(viewYear, viewMonth, 1)
    .toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
  calGrid.replaceChildren();

  // weekday names
  WEEKDAYS.forEach(function (name) {
    const cell = document.createElement('div');
    cell.className = 'cal__dow';
    cell.setAttribute('aria-hidden', 'true');
    cell.textContent = name;
    calGrid.appendChild(cell);
  });

  // empty cells before the 1st
  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  for (let i = 0; i < firstDay; i++) {
    calGrid.appendChild(document.createElement('div'));
  }

  // one button for each day
  const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate();
  for (let day = 1; day <= lastDay; day++) {
    const date = new Date(viewYear, viewMonth, day);
    const key = toKey(date);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cal__day';
    btn.textContent = day;
    btn.dataset.date = key;

    if (date <= today) {
      btn.disabled = true;
      btn.classList.add('is-past');
      btn.setAttribute('aria-label', longDate(date) + ', not available');
    } else if (unavailable.has(key)) {
      btn.disabled = true;
      btn.classList.add('is-unavailable');
      btn.setAttribute('aria-label', longDate(date) + ', unavailable');
    } else {
      btn.setAttribute('aria-label', longDate(date) + ', available');
      btn.setAttribute('aria-pressed', key === selected ? 'true' : 'false');
      if (key === selected) btn.classList.add('is-selected');
      btn.addEventListener('click', function () { selectDate(key); });
    }

    calGrid.appendChild(btn);
  }

  // month buttons
  const monthsAhead = (viewYear - today.getFullYear()) * 12 + (viewMonth - today.getMonth());
  calPrev.disabled = monthsAhead <= 0;
  calNext.disabled = monthsAhead >= MONTHS_AHEAD;
}

function selectDate(key) {
  selected = key;
  dateInput.value = key;
  dateText.textContent = longDate(keyToDate(key));
  showError('eventDateError', '', null);

  // update the buttons without redrawing, so keyboard focus stays
  calGrid.querySelectorAll('.cal__day').forEach(function (btn) {
    if (btn.disabled) return;
    const on = btn.dataset.date === key;
    btn.classList.toggle('is-selected', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}

calPrev.addEventListener('click', function () {
  viewMonth--;
  if (viewMonth < 0) { viewMonth = 11; viewYear--; }
  drawCalendar();
});

calNext.addEventListener('click', function () {
  viewMonth++;
  if (viewMonth > 11) { viewMonth = 0; viewYear++; }
  drawCalendar();
});

// ---------- validation ----------
function showError(errorId, message, field) {
  el(errorId).textContent = message;
  if (field) field.setAttribute('aria-invalid', message ? 'true' : 'false');
}

// remove an error as soon as the person fixes the field
function clearOnEdit(e) {
  const t = e.target;
  if (t.name === 'package') {
    showError('packageError', '', null);
    return;
  }
  if (t.id && t.getAttribute('aria-invalid') === 'true') {
    showError(t.id + 'Error', '', t);
  }
}
form.addEventListener('input', clearOnEdit);
form.addEventListener('change', clearOnEdit);

// returns the first field with a problem (or null if all is fine)
function validate() {
  let firstBad = null;

  function check(ok, errorId, message, field, focusTarget) {
    showError(errorId, ok ? '' : message, field);
    if (!ok && !firstBad) firstBad = focusTarget || field;
  }

  const phone = el('phone').value.replace(/[\s-]/g, '');
  const address = el('address').value.trim();

  check(
    Boolean(form.querySelector('input[name="package"]:checked')),
    'packageError', 'Please choose a package.',
    null, form.querySelector('input[name="package"]')
  );

  check(
    Boolean(selected),
    'eventDateError', 'Please select an available date.',
    null, calGrid.querySelector('.cal__day:not(:disabled)') || calNext
  );

  check(timeSelect.value !== '', 'eventTimeError', 'Please select a time.', timeSelect);

  check(
    el('fullName').value.trim().split(/\s+/).length >= 2,
    'fullNameError', 'Please enter your first and last name.', el('fullName')
  );

  check(
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el('email').value.trim()),
    'emailError', 'Please enter a valid email address.', el('email')
  );

  check(
    /^(09|\+639)\d{9}$/.test(phone),
    'phoneError', 'Enter a mobile number like 09123456789.', el('phone')
  );

  check(el('eventType').value !== '', 'eventTypeError', 'Please select an event type.', el('eventType'));

  check(el('venue').value.trim().length >= 2, 'venueError', 'Please enter the event venue.', el('venue'));

  check(address.length >= 10, 'addressError', 'Please enter the complete address.', el('address'));
  if (address.length >= 10) {
    check(
      PUERTO_PRINCESA.test(address),
      'addressError',
      'We only accept bookings within Puerto Princesa City. Please include "Puerto Princesa" in the address.',
      el('address')
    );
  }

  check(el('ack').checked, 'ackError', 'Please confirm before submitting.', el('ack'));

  return firstBad;
}

// ---------- summary screen ----------
function addRow(label, value) {
  const row = document.createElement('div');
  const dt = document.createElement('dt');
  const dd = document.createElement('dd');
  dt.textContent = label;
  dd.textContent = value;
  row.append(dt, dd);
  summaryEl.appendChild(row);
}

function showSummary() {
  const pkg = PACKAGES[form.querySelector('input[name="package"]:checked').value];
  const notes = el('notes').value.trim();

  summaryEl.replaceChildren();
  addRow('Package', pkg.name + ' (' + pkg.price + ')');
  addRow('Date', longDate(keyToDate(selected)));
  addRow('Time', timeSelect.options[timeSelect.selectedIndex].text);
  addRow('Name', el('fullName').value.trim());
  addRow('Email', el('email').value.trim());
  addRow('Contact number', el('phone').value.trim());
  addRow('Event type', el('eventType').value);
  addRow('Venue', el('venue').value.trim());
  addRow('Address', el('address').value.trim());
  addRow('Notes', notes || 'None');

  form.hidden = true;
  panel.hidden = false;
  panel.focus();
  window.scrollTo({ top: 0 });
}

form.addEventListener('submit', function (e) {
  e.preventDefault();
  const firstBad = validate();

  if (firstBad) {
    firstBad.focus();
    return;
  }
  showSummary();
});

// go back and edit (the form keeps what was typed)
el('editBtn').addEventListener('click', function () {
  panel.hidden = true;
  form.hidden = false;
  window.scrollTo({ top: 0 });
});

// first draw
drawCalendar();