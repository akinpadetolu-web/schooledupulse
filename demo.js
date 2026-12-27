// Step 1: details, then on to the video.
var form = document.getElementById('demoForm');
if (new URLSearchParams(location.search).get('interest') === 'pilot') form.elements.interest.value = 'Pilot program';

form.addEventListener('submit', function (e) {
  e.preventDefault();
  sendForm(form, 'Demo request', function (result, data) {
    // Kept only until this browser tab closes: opens step 2 and pre-fills step 3.
    sessionStorage.setItem('demoVisitor', JSON.stringify({
      name: data.name, school: data.school, email: data.email, phone: data.phone
    }));
    if (result === 'sent') { sendReply('demo', data); location.href = 'watch.html'; }
    else if (result === 'email') setStatus('Press send in your email app, then come back here and', 'watch.html', 'watch the demo');
    else setStatus('We couldn\'t save your details. Please try again, or', 'watch.html', 'go straight to the demo');
  });
});
