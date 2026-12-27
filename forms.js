// Shared by demo.html, onboarding.html and blog.html.
var formStatus = document.getElementById('formStatus');
var FIELD_NAMES = {
  name: 'Name', school: 'School', email: 'Email', phone: 'Phone', students: 'Students',
  interest: 'Interested in', date: 'Preferred day', time: 'Preferred time', timezone: 'Time zone', message: 'Message'
};

function setStatus(text, href, label) {
  formStatus.textContent = text + ' ';
  if (!href) return;
  var link = document.createElement('a');
  link.href = href;
  link.textContent = label;
  formStatus.appendChild(link);
}

// Sends the form, then calls done('sent'), done('email') or done('failed').
function sendForm(form, type, done) {
  var data = Object.fromEntries(new FormData(form));
  var subject = type + ': ' + (data.school || data.email);

  // Hidden field that people never see: only bots fill it in, and Formspree drops those.
  if (!data._gotcha) delete data._gotcha;

  if (!FORM_ENDPOINT) {
    var body = Object.keys(data).filter(function (k) { return data[k]; }).map(function (k) {
      return (FIELD_NAMES[k] || k) + ': ' + data[k];
    }).join('\r\n');
    window.location.href = 'mailto:' + CONTACT_EMAIL +
      '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    done('email', data);
    return;
  }

  var button = form.querySelector('[type="submit"]');
  button.disabled = true;
  fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(Object.assign({ subject: subject, type: type }, data))
  }).then(function (res) {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return 'sent';
  }).catch(function () {
    return 'failed';
  }).then(function (result) {
    button.disabled = false;
    done(result, data);
  });
}

// Asks api/reply.js to email the visitor. The request is already with us by now,
// so if this fails the visitor carries on as normal.
function sendReply(type, data) {
  fetch('/api/reply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: type, name: data.name, email: data.email,
      date: data.date, time: data.time, timezone: data.timezone, _gotcha: data._gotcha
    }),
    keepalive: true // still sent when the page changes straight after
  }).catch(function () {});
}
