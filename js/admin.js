// ---------- date helpers ----------
const today = new Date();
today.setHours(0, 0, 0, 0);

function toKey(date) {
  return date.getFullYear() + '-' +
    String(date.getMonth() + 1).padStart(2, '0') + '-' +
    String(date.getDate()).padStart(2, '0');
}

function keyToDate(key) {
  const p = key.split('-');
  return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
}

// the date n days from today, as text like 2026-12-25
function offsetKey(n) {
  const d = new Date(today);
  d.setDate(d.getDate() + n);
  return toKey(d);
}

function longDate(date) {
  return date.toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function shortDate(key) {
  return keyToDate(key).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

function peso(n) {
  return '₱' + n.toLocaleString('en-PH');
}

// ---------- demo data (resets when the page reloads) ----------
const STATUSES = ['Pending', 'Accepted', 'Awaiting Deposit', 'Payment Verification', 'Confirmed', 'Rejected', 'Cancelled'];

const packages = [
  { id: 'tiny-treat',   name: 'Tiny Treat',   price: 2500, prizes: '20 assorted prizes',     available: true },
  { id: 'sweet-treat',  name: 'Sweet Treat',  price: 3500, prizes: '40 assorted prizes',     available: true },
  { id: 'party-treat',  name: 'Party Treat',  price: 4500, prizes: '60 assorted prizes',     available: true },
  { id: 'little-treat', name: 'Little Treat', price: 2000, prizes: 'Client-provided prizes', available: true }
];

// "days" counts from today, so the sample dates never go out of date
const bookings = [
  { id: 'DC-001', name: 'Ana Reyes',       email: 'ana.sample@example.com',    phone: '0900 000 0001', pkg: 'sweet-treat',  days: 12,  time: '2:00 PM',  type: 'Birthday',        venue: 'Sample Venue A', notes: 'Please set up near the entrance.', status: 'Confirmed' },
  { id: 'DC-002', name: 'Marco Dela Cruz', email: 'marco.sample@example.com',  phone: '0900 000 0002', pkg: 'party-treat',  days: 20,  time: '10:00 AM', type: 'Corporate event', venue: 'Sample Venue B', notes: '',                                 status: 'Pending' },
  { id: 'DC-003', name: 'Liza Mendoza',    email: 'liza.sample@example.com',   phone: '0900 000 0003', pkg: 'tiny-treat',   days: 5,   time: '3:00 PM',  type: 'Birthday',        venue: 'Sample Venue C', notes: '',                                 status: 'Awaiting Deposit' },
  { id: 'DC-004', name: 'Paolo Garcia',    email: 'paolo.sample@example.com',  phone: '0900 000 0004', pkg: 'little-treat', days: 33,  time: '1:00 PM',  type: 'Party',           venue: 'Sample Venue D', notes: 'We will bring our own prizes.',    status: 'Payment Verification' },
  { id: 'DC-005', name: 'Jenny Ramos',     email: 'jenny.sample@example.com',  phone: '0900 000 0005', pkg: 'sweet-treat',  days: 40,  time: '4:00 PM',  type: 'Celebration',     venue: 'Sample Venue E', notes: '',                                 status: 'Pending' },
  { id: 'DC-006', name: 'Carlo Bautista',  email: 'carlo.sample@example.com',  phone: '0900 000 0006', pkg: 'party-treat',  days: -10, time: '11:00 AM', type: 'Birthday',        venue: 'Sample Venue F', notes: '',                                 status: 'Confirmed' },
  { id: 'DC-007', name: 'Trisha Navarro',  email: 'trisha.sample@example.com', phone: '0900 000 0007', pkg: 'tiny-treat',   days: -25, time: '2:00 PM',  type: 'Party',           venue: 'Sample Venue G', notes: '',                                 status: 'Cancelled' },
  { id: 'DC-008', name: 'Ben Villanueva',  email: 'ben.sample@example.com',    phone: '0900 000 0008', pkg: 'sweet-treat',  days: 26,  time: '9:00 AM',  type: 'Birthday',        venue: 'Sample Venue H', notes: '',                                 status: 'Accepted' },
  { id: 'DC-009', name: 'Rosa Aquino',     email: 'rosa.sample@example.com',   phone: '0900 000 0009', pkg: 'party-treat',  days: 18,  time: '5:00 PM',  type: 'Celebration',     venue: 'Sample Venue I', notes: '',                                 status: 'Confirmed' }
];

bookings.forEach(function (b) {
  b.date = offsetKey(b.days);
  b.address = 'Sample Street, Brgy. Sample, Puerto Princesa City';
});

// sample blocked dates (days from today)
const blocked = new Set([3, 4, 10, 25, 35].map(offsetKey));

// ---------- small helpers ----------
const $ = function (id) { return document.getElementById(id); };

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function getPackage(id) {
  return packages.find(function (p) { return p.id === id; });
}

function badge(status) {
  return make('span', 'badge badge--' + status.toLowerCase().replace(/\s+/g, '-'), status);
}

// adds one row to a <dl class="info">
function addInfo(dl, label, value) {
  const row = make('div');
  const dd = make('dd');
  row.appendChild(make('dt', '', label));
  if (value instanceof Node) {
    dd.appendChild(value);
  } else {
    dd.textContent = value;
  }
  row.appendChild(dd);
  dl.appendChild(row);
}

function actionButton(label, handler, outline) {
  const btn = make('button', 'btn btn--small' + (outline ? ' btn--outline' : ''), label);
  btn.type = 'button';
  btn.addEventListener('click', handler);
  return btn;
}

// ---------- message at the bottom ----------
const toast = $('toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2800);
}

// ---------- confirmation popup ----------
const confirmDialog = $('confirmDialog');

// returns a promise: true if the admin confirms, false if not
function askConfirm(title, message, okLabel) {
  return new Promise(function (resolve) {
    $('confirmTitle').textContent = title;
    $('confirmMessage').textContent = message;
    $('confirmOk').textContent = okLabel;
    confirmDialog.returnValue = '';

    function onClose() {
      confirmDialog.removeEventListener('close', onClose);
      resolve(confirmDialog.returnValue === 'ok');
    }
    confirmDialog.addEventListener('close', onClose);
    confirmDialog.showModal();
  });
}

// ---------- change a status ----------
function setStatus(booking, status, focusSelect) {
  booking.status = status;
  renderAll();

  if (focusSelect) {
    const select = document.querySelector('select[data-id="' + booking.id + '"]');
    if (select) select.focus();
  }
  showToast(booking.id + ' is now ' + status + ' (demo)');
}

// ---------- overview ----------
function renderStats() {
  const todayKey = toKey(today);
  const count = function (status) {
    return bookings.filter(function (b) { return b.status === status; }).length;
  };
  const upcoming = bookings.filter(function (b) {
    return b.status === 'Confirmed' && b.date >= todayKey;
  }).length;
  const pending = count('Pending');
  const toVerify = count('Payment Verification');

  $('statTotal').textContent = bookings.length;
  $('statPending').textContent = pending;
  $('statConfirmed').textContent = count('Confirmed');
  $('statUpcoming').textContent = upcoming;

  $('attnPending').textContent = pending + (pending === 1 ? ' pending request' : ' pending requests');
  $('attnPayments').textContent = toVerify + (toVerify === 1 ? ' payment' : ' payments') + ' to verify';
}

function renderUpcoming() {
  const list = $('upcomingList');
  const todayKey = toKey(today);
  list.replaceChildren();

  const items = bookings
    .filter(function (b) { return b.status === 'Confirmed' && b.date >= todayKey; })
    .sort(function (a, b) { return a.date.localeCompare(b.date); })
    .slice(0, 5);

  if (items.length === 0) {
    list.appendChild(make('li', 'empty', 'No upcoming confirmed events.'));
    return;
  }

  items.forEach(function (b) {
    const li = make('li');
    li.appendChild(make('strong', '', shortDate(b.date)));
    li.appendChild(make('span', '', b.name + ', ' + getPackage(b.pkg).name + ', ' + b.time));
    list.appendChild(li);
  });
}

// ---------- bookings table ----------
const statusFilter = $('statusFilter');

STATUSES.forEach(function (s) {
  const option = make('option', '', s);
  option.value = s;
  statusFilter.appendChild(option);
});
statusFilter.addEventListener('change', renderBookings);

function statusSelect(b) {
  const select = make('select', 'select-sm');
  select.dataset.id = b.id;
  select.setAttribute('aria-label', 'Change status for ' + b.id);

  STATUSES.forEach(function (s) {
    const option = make('option', '', s);
    option.value = s;
    if (s === b.status) option.selected = true;
    select.appendChild(option);
  });

  select.addEventListener('change', async function () {
    const next = select.value;

    // ask first for changes that are hard to undo
    if (next === 'Rejected' || next === 'Cancelled') {
      const rejecting = next === 'Rejected';
      const ok = await askConfirm(
        rejecting ? 'Reject this request?' : 'Cancel this booking?',
        b.id + ' (' + b.name + ') will be marked as ' + next.toLowerCase() + '. The customer is not notified in this demo.',
        rejecting ? 'Yes, reject' : 'Yes, cancel'
      );
      if (!ok) {
        select.value = b.status;
        return;
      }
    }
    setStatus(b, next, true);
  });

  return select;
}

function renderBookings() {
  const body = $('bookingsBody');
  const filter = statusFilter.value;
  body.replaceChildren();

  const rows = bookings
    .filter(function (b) { return filter === 'all' || b.status === filter; })
    .sort(function (a, b) { return a.date.localeCompare(b.date); });

  $('bookingsEmpty').hidden = rows.length > 0;

  rows.forEach(function (b) {
    const tr = document.createElement('tr');

    tr.appendChild(make('td', '', b.id));

    const who = make('td');
    who.appendChild(make('strong', '', b.name));
    who.appendChild(make('span', 'cell-sub', b.email));
    tr.appendChild(who);

    tr.appendChild(make('td', '', getPackage(b.pkg).name));

    const when = make('td');
    when.appendChild(make('span', '', shortDate(b.date)));
    when.appendChild(make('span', 'cell-sub', b.time));
    tr.appendChild(when);

    const status = make('td');
    status.appendChild(badge(b.status));
    tr.appendChild(status);

    const update = make('td');
    update.appendChild(statusSelect(b));
    tr.appendChild(update);

    const details = make('td');
    details.appendChild(actionButton('Details', function () { showDetails(b); }, true));
    tr.appendChild(details);

    body.appendChild(tr);
  });
}

// ---------- booking details popup ----------
const detailDialog = $('detailDialog');

function showDetails(b) {
  const list = $('detailList');
  const pkg = getPackage(b.pkg);
  list.replaceChildren();

  $('detailTitle').textContent = 'Booking ' + b.id;
  addInfo(list, 'Status', badge(b.status));
  addInfo(list, 'Package', pkg.name + ' (' + peso(pkg.price) + ')');
  addInfo(list, 'Event date', longDate(keyToDate(b.date)));
  addInfo(list, 'Time', b.time);
  addInfo(list, 'Customer', b.name);
  addInfo(list, 'Email', b.email);
  addInfo(list, 'Contact number', b.phone);
  addInfo(list, 'Event type', b.type);
  addInfo(list, 'Venue', b.venue);
  addInfo(list, 'Address', b.address);
  addInfo(list, 'Notes', b.notes || 'None');

  detailDialog.showModal();
}

// ---------- customers ----------
function renderCustomers() {
  const body = $('customersBody');
  const map = new Map();
  body.replaceChildren();

  bookings.forEach(function (b) {
    const c = map.get(b.email) || { name: b.name, email: b.email, phone: b.phone, count: 0, last: b.date };
    c.count++;
    if (b.date > c.last) c.last = b.date;
    map.set(b.email, c);
  });

  Array.from(map.values())
    .sort(function (a, b) { return a.name.localeCompare(b.name); })
    .forEach(function (c) {
      const tr = document.createElement('tr');
      tr.appendChild(make('td', '', c.name));
      tr.appendChild(make('td', '', c.email));
      tr.appendChild(make('td', '', c.phone));
      tr.appendChild(make('td', '', String(c.count)));
      tr.appendChild(make('td', '', shortDate(c.last)));
      body.appendChild(tr);
    });
}

// ---------- packages ----------
function renderPackages() {
  const body = $('packagesBody');
  body.replaceChildren();

  packages.forEach(function (p) {
    const tr = document.createElement('tr');
    tr.appendChild(make('td', '', p.name));
    tr.appendChild(make('td', '', p.prizes));

    const priceCell = make('td');
    const input = make('input', 'input-sm');
    input.type = 'number';
    input.min = '1';
    input.step = '1';
    input.value = p.price;
    input.setAttribute('aria-label', 'Price for ' + p.name);
    priceCell.appendChild(input);
    tr.appendChild(priceCell);

    const availCell = make('td');
    const label = make('label', 'check');
    const box = make('input');
    box.type = 'checkbox';
    box.checked = p.available;
    label.appendChild(box);
    label.appendChild(make('span', '', 'Available'));
    availCell.appendChild(label);
    tr.appendChild(availCell);

    const saveCell = make('td');
    saveCell.appendChild(actionButton('Save', function () {
      const price = Number(input.value);
      if (!Number.isInteger(price) || price < 1 || price > 1000000) {
        input.setAttribute('aria-invalid', 'true');
        showToast('Enter a whole number for the price.');
        input.focus();
        return;
      }
      input.setAttribute('aria-invalid', 'false');
      p.price = price;
      p.available = box.checked;
      renderPayments();
      showToast(p.name + ' saved (demo)');
    }));
    tr.appendChild(saveCell);

    body.appendChild(tr);
  });
}

// ---------- payments ----------
function renderPayments() {
  const list = $('payList');
  list.replaceChildren();

  const items = bookings.filter(function (b) {
    return b.status === 'Awaiting Deposit' || b.status === 'Payment Verification';
  });
  $('payEmpty').hidden = items.length > 0;

  items.forEach(function (b) {
    const pkg = getPackage(b.pkg);
    const deposit = pkg.price / 2;
    const card = make('article', 'pay');

    const head = make('div', 'pay__head');
    head.appendChild(make('h3', '', b.name + ' (' + b.id + ')'));
    head.appendChild(badge(b.status));
    card.appendChild(head);

    const info = make('dl', 'info');
    addInfo(info, 'Package', pkg.name + ' (' + peso(pkg.price) + ')');
    addInfo(info, 'Deposit due (50%)', peso(deposit));
    addInfo(info, 'Event date', shortDate(b.date));
    card.appendChild(info);

    const actions = make('div', 'pay__actions');

    if (b.status === 'Payment Verification') {
      card.appendChild(make('div', 'receipt', 'Receipt preview (not available in the demo). Sample reference: DEMO-' + b.id.slice(3)));

      actions.appendChild(actionButton('Verify payment', async function () {
        const ok = await askConfirm(
          'Verify this payment?',
          'Only verify after you have checked that the deposit of ' + peso(deposit) + ' was actually received. This confirms the booking.',
          'Yes, verify'
        );
        if (ok) setStatus(b, 'Confirmed');
      }));

      actions.appendChild(actionButton('Reject proof', async function () {
        const ok = await askConfirm(
          'Reject this proof?',
          'The booking goes back to Awaiting Deposit. The customer is not notified in this demo.',
          'Yes, reject'
        );
        if (ok) setStatus(b, 'Awaiting Deposit');
      }, true));
    } else {
      card.appendChild(make('div', 'receipt', 'No payment proof submitted yet'));

      actions.appendChild(actionButton('Mark proof received (demo)', function () {
        setStatus(b, 'Payment Verification');
      }, true));
    }

    card.appendChild(actions);
    list.appendChild(card);
  });
}

// ---------- calendar ----------
const MONTHS_AHEAD = 11;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const calGrid = $('adminCalGrid');
const calPrev = $('adminCalPrev');
const calNext = $('adminCalNext');

let viewYear = today.getFullYear();
let viewMonth = today.getMonth();

// dates that already have a confirmed booking
function bookedKeys() {
  return new Set(
    bookings.filter(function (b) { return b.status === 'Confirmed'; })
            .map(function (b) { return b.date; })
  );
}

function drawCalendar(focusKey) {
  const booked = bookedKeys();

  $('adminCalTitle').textContent = new Date(viewYear, viewMonth, 1)
    .toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
  calGrid.replaceChildren();

  WEEKDAYS.forEach(function (name) {
    const cell = make('div', 'cal__dow', name);
    cell.setAttribute('aria-hidden', 'true');
    calGrid.appendChild(cell);
  });

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  for (let i = 0; i < firstDay; i++) calGrid.appendChild(make('div'));

  const lastDay = new Date(viewYear, viewMonth + 1, 0).getDate();
  for (let day = 1; day <= lastDay; day++) {
    const date = new Date(viewYear, viewMonth, day);
    const key = toKey(date);
    const btn = make('button', 'cal__day', String(day));
    btn.type = 'button';
    btn.dataset.date = key;

    if (date <= today) {
      btn.disabled = true;
      btn.classList.add('is-past');
      btn.setAttribute('aria-label', longDate(date) + ', past date');
    } else if (booked.has(key)) {
      btn.disabled = true;
      btn.classList.add('is-booked');
      btn.setAttribute('aria-label', longDate(date) + ', booked');
    } else if (blocked.has(key)) {
      btn.classList.add('is-unavailable');
      btn.setAttribute('aria-label', longDate(date) + ', blocked. Select to make available');
      btn.addEventListener('click', function () { toggleBlocked(key); });
    } else {
      btn.setAttribute('aria-label', longDate(date) + ', available. Select to block');
      btn.addEventListener('click', function () { toggleBlocked(key); });
    }

    calGrid.appendChild(btn);
  }

  const monthsAhead = (viewYear - today.getFullYear()) * 12 + (viewMonth - today.getMonth());
  calPrev.disabled = monthsAhead <= 0;
  calNext.disabled = monthsAhead >= MONTHS_AHEAD;

  if (focusKey) {
    const target = calGrid.querySelector('[data-date="' + focusKey + '"]');
    if (target) target.focus();
  }
}

function toggleBlocked(key) {
  const wasBlocked = blocked.has(key);
  if (wasBlocked) blocked.delete(key); else blocked.add(key);

  drawCalendar(key);
  renderBlockedList();
  showToast(shortDate(key) + (wasBlocked ? ' is available again (demo)' : ' is now blocked (demo)'));
}

function renderBlockedList() {
  const list = $('blockedList');
  const keys = Array.from(blocked).sort();
  list.replaceChildren();
  $('blockedEmpty').hidden = keys.length > 0;

  keys.forEach(function (key) {
    const li = make('li');
    const remove = make('button', 'linkbtn', 'Remove');
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Remove blocked date ' + longDate(keyToDate(key)));
    remove.addEventListener('click', function () { toggleBlocked(key); });

    li.appendChild(make('span', '', longDate(keyToDate(key))));
    li.appendChild(remove);
    list.appendChild(li);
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

// ---------- switching sections ----------
const views = document.querySelectorAll('.view');
const tabs = document.querySelectorAll('.admin__tab');

function showView(name, moveFocus) {
  views.forEach(function (v) { v.hidden = v.id !== 'view-' + name; });

  tabs.forEach(function (t) {
    if (t.dataset.view === name) {
      t.setAttribute('aria-current', 'page');
    } else {
      t.removeAttribute('aria-current');
    }
  });

  if (moveFocus) {
    document.querySelector('#view-' + name + ' h1').focus();
    window.scrollTo({ top: 0 });
  }
}

tabs.forEach(function (tab) {
  tab.addEventListener('click', function () { showView(tab.dataset.view, true); });
});

// shortcut buttons in the overview
document.querySelectorAll('[data-go]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    if (btn.dataset.filter) {
      statusFilter.value = btn.dataset.filter;
      renderBookings();
    }
    showView(btn.dataset.go, true);
  });
});

// ---------- start ----------
function renderAll() {
  renderStats();
  renderUpcoming();
  renderBookings();
  renderCustomers();
  renderPayments();
  drawCalendar();
  renderBlockedList();
}

renderPackages();
renderAll();