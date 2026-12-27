// Sends the automatic reply after someone submits the demo or onboarding form.
// Runs on Vercel. Needs the RESEND_API_KEY environment variable; never put the key in this file.
const crypto = require('crypto');

const FROM = 'SchoolEduPulse <support@schooledupulse.com>';
const REPLY_TO = 'support@schooledupulse.com';
const SITE = 'https://www.schooledupulse.com';

// Letters, spaces, hyphens and apostrophes only, so nobody can use the name field to send links.
function cleanName(value) {
  return String(value || '').replace(/[^\p{L}\p{M}' -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40);
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// "Monday 11 January 2027 at 10:00 (Africa/Lagos time)", or '' if anything looks wrong.
function meetingTime(date, time, timezone) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time || '')) return '';
  const day = new Date(date + 'T00:00:00Z');
  if (isNaN(day) || day.toISOString().slice(0, 10) !== date) return '';
  const text = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  }).format(day).replace(',', '');
  let zone = '';
  try {
    if (timezone) { new Intl.DateTimeFormat('en', { timeZone: timezone }); zone = ' (' + timezone + ' time)'; }
  } catch (e) { /* unknown time zone: leave it out */ }
  return text + ' at ' + time + zone;
}

function buildEmail(type, body) {
  const name = cleanName(body.name);
  const hello = name ? 'Hello ' + name + ',' : 'Hello,';
  if (type === 'demo') {
    return {
      subject: 'Your SchoolEduPulse demo',
      lines: [
        hello,
        'Thank you for your interest in SchoolEduPulse. You can watch the recorded demo whenever it suits you.',
        'If you like what you see, book an onboarding meeting and we\'ll go through setting it up for your school: ' + SITE + '/onboarding.html',
        'Have a question? Just reply to this email.'
      ],
      button: ['Watch the demo', SITE + '/watch.html?from=email']
    };
  }
  const when = meetingTime(body.date, body.time, body.timezone);
  return {
    subject: 'We have your onboarding meeting request',
    lines: [
      hello,
      'Thank you for asking for an onboarding meeting with SchoolEduPulse.' + (when ? ' You asked for ' + when + '.' : '') +
        ' Your meeting isn\'t booked yet: we\'ll email you to confirm the time.',
      'Need to change something? Just reply to this email.'
    ],
    button: ['Watch the demo again', SITE + '/watch.html?from=email']
  };
}

function render(email) {
  const footer = 'You\'re receiving this because this address was entered on ' + SITE.replace('https://', '') +
    '. If that wasn\'t you, you can ignore this email.';
  const [label, url] = email.button;
  const p = (t) => '<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#141922">' +
    escapeHtml(t).replace(SITE + '/onboarding.html', '<a href="' + SITE + '/onboarding.html" style="color:#2340c3">choose a day and time</a>') + '</p>';
  return {
    text: [email.lines[0], email.lines[1], label + ': ' + url, ...email.lines.slice(2), 'School Educational Pulse\nIbadan, Nigeria', footer].join('\n\n'),
    html: '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;padding:24px 12px;background:#f3f4f8;font-family:Arial,Helvetica,sans-serif">' +
      '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px 24px">' +
      '<p style="margin:0 0 24px;font-size:18px;font-weight:bold;color:#2340c3">School Educational Pulse</p>' +
      p(email.lines[0]) + p(email.lines[1]) +
      '<p style="margin:0 0 24px"><a href="' + url + '" style="display:inline-block;background:#2340c3;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:12px 24px;border-radius:8px">' + label + '</a></p>' +
      email.lines.slice(2).map(p).join('') +
      '<p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #e3e6ec;font-size:13px;line-height:1.5;color:#606a7b">School Educational Pulse, Ibadan, Nigeria<br>' + escapeHtml(footer) + '</p>' +
      '</div></body></html>'
  };
}

module.exports = async function (req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  // Only accept requests made by pages on this same site.
  let originHost = '';
  try { originHost = new URL(req.headers.origin).host; } catch (e) { /* no origin */ }
  if (!originHost || originHost !== req.headers.host) return res.status(403).json({ ok: false });

  let body;
  try { body = req.body; } catch (e) { /* not valid JSON */ }
  if (!body || typeof body !== 'object') return res.status(400).json({ ok: false });
  if (body._gotcha) return res.status(200).json({ ok: true }); // a bot: pretend it worked

  const to = String(body.email || '').trim().toLowerCase();
  if (to.length > 254 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}$/.test(to)) return res.status(400).json({ ok: false });
  if (body.type !== 'demo' && body.type !== 'onboarding') return res.status(400).json({ ok: false });

  if (!process.env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not set');
    return res.status(500).json({ ok: false });
  }

  const email = buildEmail(body.type, body);
  // Resend sends only once per key, so each address gets at most one of each reply a day.
  const day = new Date().toISOString().slice(0, 10);
  const key = crypto.createHash('sha256').update([body.type, to, day].join('|')).digest('hex');

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': key
      },
      body: JSON.stringify(Object.assign({ from: FROM, to: [to], reply_to: REPLY_TO, subject: email.subject }, render(email)))
    });
    if (r.ok || r.status === 409) return res.status(200).json({ ok: true }); // 409: already sent today
    console.error('Resend error', r.status, (await r.text()).slice(0, 300));
  } catch (e) {
    console.error('Resend request failed', e.message);
  }
  return res.status(502).json({ ok: false });
};
