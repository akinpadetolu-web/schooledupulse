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
