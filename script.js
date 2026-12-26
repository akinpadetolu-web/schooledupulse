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
