// ============================================================
// SITE SETTINGS: fill these in before going live
// ============================================================
// Used by every page. Paste the full address between the quotes.
// While one is empty, clicking that link shows a short notice instead.
// schooledupulse.com was not loading on 26 Dec 2026 (Cloudflare error 1000).
// Once it works again, fill in:
//   login:   'https://login.schooledupulse.com'
//   privacy: 'https://schooledupulse.com/privacy-policy'
//   terms:   'https://schooledupulse.com/terms-of-service'
var LINKS = {
  login: '',
  privacy: '',
  terms: '',
  linkedin: 'https://www.linkedin.com/company/school-educational-pulse/',
  x: 'https://x.com/Schooledupulse',
  instagram: 'https://www.instagram.com/schooledupulse/',
  facebook: 'https://www.facebook.com/share/1D4H5UeEz2/',
  youtube: 'https://youtube.com/@schooledupulse',
  pinterest: 'https://www.pinterest.com/schooleducationalpulse/'
};

var CONTACT_EMAIL = 'support@schooledupulse.com';

// Address of a form service or your own backend that accepts a JSON POST.
// Receives the demo, onboarding and newsletter forms (Formspree).
// While empty, the forms open the visitor's email app with the details filled in.
var FORM_ENDPOINT = 'https://formspree.io/f/xeakvvpj';

// The recorded demo: a YouTube or Vimeo link, or a video file such as 'videos/demo.mp4'.
var DEMO_VIDEO = 'https://youtu.be/GyZ3-zktZVw';

// Optional: a calendar booking link (Calendly, Google Calendar and so on).
// While empty, visitors ask for a day and time with the form on onboarding.html.
var BOOKING_URL = '';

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
