// Step 3: ask for a meeting time.
if (BOOKING_URL) location.replace(BOOKING_URL);

var form = document.getElementById('onboardingForm');
var visitor = JSON.parse(sessionStorage.getItem('demoVisitor') || '{}');
['name', 'school', 'email', 'phone'].forEach(function (k) {
  if (visitor[k]) form.elements[k].value = visitor[k];
});

var now = new Date();
form.elements.date.min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
form.elements.timezone.value = Intl.DateTimeFormat().resolvedOptions().timeZone || '';

form.addEventListener('submit', function (e) {
  e.preventDefault();
  sendForm(form, 'Onboarding meeting request', function (result, data) {
    if (result === 'sent') {
      sendReply('onboarding', data);
      form.elements.message.value = '';
      setStatus('Thank you. We have your request and will email you to confirm the meeting.');
    } else if (result === 'email') {
      setStatus('Press send in your email app to finish. If it didn\'t open, write to us at', 'mailto:' + CONTACT_EMAIL, CONTACT_EMAIL);
    } else {
      setStatus('Your request didn\'t go through. Please try again, or write to us at', 'mailto:' + CONTACT_EMAIL, CONTACT_EMAIL);
    }
  });
});
