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

// ---- Newsletter ----
var newsletter = document.getElementById('newsletterForm');
newsletter.addEventListener('submit', function (e) {
  e.preventDefault();
  sendForm(newsletter, 'Newsletter signup', function (result) {
    if (result === 'sent') {
      newsletter.reset();
      setStatus('Thank you. We have your signup.');
    } else if (result === 'email') {
      setStatus('Press send in your email app to finish signing up. If it didn\'t open, write to us at', 'mailto:' + CONTACT_EMAIL, CONTACT_EMAIL);
    } else {
      setStatus('Your signup didn\'t go through. Please try again, or write to us at', 'mailto:' + CONTACT_EMAIL, CONTACT_EMAIL);
    }
  });
});
