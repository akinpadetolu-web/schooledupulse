// ---- Category filter ----
var grid = document.getElementById('postGrid');
var empty = document.getElementById('emptyState');
var filterBar = document.getElementById('filterBar');

filterBar.addEventListener('click', function (e) {
  var btn = e.target.closest('.pill-filter');
  if (!btn) return;
  filterBar.querySelectorAll('.pill-filter').forEach(function (b) {
    b.classList.toggle('is-active', b === btn);
    b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
  });
  var cat = btn.dataset.cat;
  var shown = 0;
  grid.querySelectorAll('.post-card').forEach(function (card) {
    var match = cat === 'All' || card.dataset.cat === cat;
    card.style.display = match ? '' : 'none';
    if (match) shown++;
  });
  empty.style.display = shown === 0 ? 'block' : 'none';
  // The bar stays on screen while reading, so bring the results back into view
  if (grid.getBoundingClientRect().top < 0) grid.scrollIntoView();
});

// ---- Newsletter: opens the visitor's email app with the request filled in ----
document.getElementById('newsletterForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var email = this.elements.email.value;
  window.location.href = 'mailto:' + CONTACT_EMAIL +
    '?subject=' + encodeURIComponent('Newsletter signup') +
    '&body=' + encodeURIComponent('Please add me to the newsletter: ' + email);
  var status = document.getElementById('newsletterStatus');
  status.textContent = 'Press send in your email app to finish signing up. If it didn\'t open, write to us at ';
  var link = document.createElement('a');
  link.href = 'mailto:' + CONTACT_EMAIL;
  link.textContent = CONTACT_EMAIL;
  status.appendChild(link);
});
