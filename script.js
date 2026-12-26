// ============================================================
// SITE SETTINGS: fill these in before going live
// ============================================================
// Paste the full address between the quotes, e.g. 'https://app.example.com/login'.
// While one is empty, clicking that link shows a short notice instead.
var LINKS = {
  login: '',
  blog: '',
  privacy: '',
  terms: '',
  linkedin: '',
  x: '',
  instagram: '',
  facebook: '',
  youtube: ''
};

var CONTACT_EMAIL = 'support@schooledupulse.com';

// Address of a form service or your own backend that accepts a JSON POST.
// While empty, the demo form opens the visitor's email app with the request filled in.
var FORM_ENDPOINT = '';

// ---- Navbar: solid background after scrolling ----
var nav = document.getElementById('nav');
var onScroll = function () {
  if (window.scrollY > 40) nav.classList.add('is-scrolled');
  else nav.classList.remove('is-scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---- Mobile menu ----
var burger = document.getElementById('burger');
var menu = document.getElementById('mobileMenu');
var burgerIcon = document.getElementById('burger-icon');

var menuIcon = '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>';
var closeIcon = '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>';

function setMenu(open) {
  menu.classList.toggle('is-open', open);
  nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  burgerIcon.innerHTML = open ? closeIcon : menuIcon;
}

burger.addEventListener('click', function () {
  setMenu(!menu.classList.contains('is-open'));
});

menu.querySelectorAll('a').forEach(function (a) {
  a.addEventListener('click', function () { setMenu(false); });
});

// ---- FAQ accordion ----
document.querySelectorAll('.faq-item').forEach(function (item) {
  item.querySelector('.faq-q').addEventListener('click', function () {
    var isOpen = item.classList.contains('is-open');
    document.querySelectorAll('.faq-item').forEach(function (other) {
      other.classList.remove('is-open');
      other.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      item.classList.add('is-open');
      this.setAttribute('aria-expanded', 'true');
    }
  });
});

// ---- Footer year ----
document.getElementById('year').textContent = new Date().getFullYear();

// ---- Links from LINKS above ----
var toast = document.getElementById('toast');
var toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 3500);
}

document.querySelectorAll('[data-link]').forEach(function (a) {
  var url = LINKS[a.dataset.link];
  if (url) { a.href = url; return; }
  a.addEventListener('click', function (e) {
    e.preventDefault();
    showToast('This page isn\'t available yet. Email ' + CONTACT_EMAIL + ' for help.');
  });
});

// ---- Demo form ----
var form = document.getElementById('demoForm');
var formStatus = document.getElementById('formStatus');

document.querySelectorAll('a[href="#demo"]').forEach(function (a) {
  a.addEventListener('click', function () {
    form.elements.interest.value = a.dataset.interest || 'Free demo';
  });
});

function setStatus(text) {
  formStatus.textContent = text + ' ';
  var link = document.createElement('a');
  link.href = 'mailto:' + CONTACT_EMAIL;
  link.textContent = CONTACT_EMAIL;
  formStatus.appendChild(link);
}

form.addEventListener('submit', function (e) {
  e.preventDefault();
  var data = Object.fromEntries(new FormData(form));

  if (!FORM_ENDPOINT) {
    var body = [
      'Name: ' + data.name,
      'School: ' + data.school,
      'Email: ' + data.email,
      'Phone: ' + (data.phone || 'Not given'),
      'Students: ' + data.students,
      'Interested in: ' + data.interest,
      '',
      data.message
    ].join('\r\n');
    window.location.href = 'mailto:' + CONTACT_EMAIL +
      '?subject=' + encodeURIComponent(data.interest + ' request: ' + data.school) +
      '&body=' + encodeURIComponent(body);
    setStatus('Press send in your email app to finish your request. If it didn\'t open, write to us at');
    return;
  }

  var button = form.querySelector('[type="submit"]');
  button.disabled = true;
  fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(data)
  }).then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    form.reset();
    formStatus.textContent = 'Thank you. We have your request and will be in touch to arrange a time.';
  }).catch(function () {
    setStatus('Your request didn\'t go through. Please try again, or write to us at');
  }).finally(function () {
    button.disabled = false;
  });
});
