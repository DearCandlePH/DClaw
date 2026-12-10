// phone menu
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

function closeMenu() {
  navMenu.classList.remove('is-open');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Open menu');
}

navToggle.addEventListener('click', function () {
  const isOpen = navMenu.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', isOpen);
  navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
});

navMenu.querySelectorAll('a').forEach(function (link) {
  link.addEventListener('click', closeMenu);
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeMenu();
});

// mark the current page in the menu
const currentPage = location.pathname.split('/').pop() || 'home.html';
navMenu.querySelectorAll('a:not(.btn)').forEach(function (link) {
  if (link.getAttribute('href') === currentPage) {
    link.classList.add('is-active');
    link.setAttribute('aria-current', 'page');
  }
});

// fade in items when they appear on screen
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach(function (item) { observer.observe(item); });
} else {
  revealItems.forEach(function (item) { item.classList.add('is-visible'); });
}

// footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// gallery: filters and lightbox (only runs on gallery.html)
const gallery = document.getElementById('gallery');

if (gallery) {
  const tiles = Array.from(gallery.querySelectorAll('.tile'));
  const filters = document.querySelectorAll('.filter');
  const box = document.getElementById('lightbox');
  const boxMedia = document.getElementById('lbMedia');
  const boxCaption = document.getElementById('lbCaption');
  let visible = tiles.slice();
  let current = 0;

  // filter buttons
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const category = btn.dataset.filter;

      filters.forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn);
      });

      tiles.forEach(function (tile) {
        tile.hidden = !(category === 'all' || tile.dataset.category === category);
      });

      visible = tiles.filter(function (tile) { return !tile.hidden; });
    });
  });

  // show one photo in the lightbox
  function show(index) {
    current = (index + visible.length) % visible.length;
    const tile = visible[current];
    boxMedia.replaceChildren(tile.querySelector('.tile__media').cloneNode(true));
    boxCaption.textContent = tile.dataset.caption;
  }

  tiles.forEach(function (tile) {
    tile.addEventListener('click', function () {
      visible = tiles.filter(function (t) { return !t.hidden; });
      show(visible.indexOf(tile));
      box.showModal();
    });
  });

  document.getElementById('lbClose').addEventListener('click', function () { box.close(); });
  document.getElementById('lbPrev').addEventListener('click', function () { show(current - 1); });
  document.getElementById('lbNext').addEventListener('click', function () { show(current + 1); });

  // click the dark area to close
  box.addEventListener('click', function (e) {
    if (e.target === box) box.close();
  });

  // arrow keys
  document.addEventListener('keydown', function (e) {
    if (!box.open) return;
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
}