// Emails sent after someone submits the demo or onboarding form:
//   demo form:       the demo link now, plus one reminder to book, scheduled for later
//   onboarding form: confirms we have the request, and cancels the waiting reminder
// Runs on Vercel. Needs the RESEND_API_KEY environment variable with "Full access"
// (needed to find and cancel reminders); never put the key in this file.
const crypto = require('crypto');

const FROM = 'SchoolEduPulse <support@schooledupulse.com>';
const REPLY_TO = 'support@schooledupulse.com';
const SITE = 'https://www.schooledupulse.com';
const REMINDER_DAYS = 2; // how long after the demo request the reminder goes out (30 at most)

// Also used to recognise these emails in Resend's list, so keep each one different.
const SUBJECTS = {
  demo: 'Your SchoolEduPulse demo',
  onboarding: 'We have your onboarding meeting request',
  reminder: 'Ready to see SchoolEduPulse in your school?'
};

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
      subject: SUBJECTS.demo,
      lines: [
        hello,
        'Thank you for your interest in SchoolEduPulse. You can watch the recorded demo whenever it suits you.',
        'If you like what you see, book an onboarding meeting and we\'ll go through setting it up for your school: ' + SITE + '/onboarding.html',
        'Have a question? Just reply to this email.'
      ],
      button: ['Watch the demo', SITE + '/watch.html?from=email']
    };
  }
  if (type === 'reminder') {
    return {
      subject: SUBJECTS.reminder,
      lines: [
        hello,
        'You recently asked to see the SchoolEduPulse demo. If you liked it, the next step is an onboarding meeting, where we\'ll go through setting it up for your school and answer your questions. It\'s free, and you don\'t have to buy anything.',
        'Haven\'t watched the demo yet? It\'s here: ' + SITE + '/watch.html?from=email',
        'Already booked, or not interested? You don\'t need to do anything. This is the only reminder we\'ll send.'
      ],
      button: ['Choose a day and time', SITE + '/onboarding.html']
    };
  }
  const when = meetingTime(body.date, body.time, body.timezone);
  return {
    subject: SUBJECTS.onboarding,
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
  const link = (path, words) => '<a href="' + SITE + path + '" style="color:#2340c3">' + words + '</a>';
  const p = (t) => '<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#141922">' +
    escapeHtml(t).replace(SITE + '/onboarding.html', link('/onboarding.html', 'choose a day and time'))
      .replace(SITE + '/watch.html?from=email', link('/watch.html?from=email', 'watch the demo')) + '</p>';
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

function resend(path, options) {
  return fetch('https://api.resend.com' + path, Object.assign({}, options, {
    headers: Object.assign({
      Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
      'Content-Type': 'application/json'
    }, options && options.headers)
  }));
}

// Throws unless Resend accepted the email.
async function sendEmail(type, to, body, scheduledAt) {
  const email = buildEmail(type, body);
  // Resend sends only once per key, so each address gets at most one of each email a day.
  const day = new Date().toISOString().slice(0, 10);
  const key = crypto.createHash('sha256').update([type, to, day].join('|')).digest('hex');
  const message = Object.assign({ from: FROM, to: [to], reply_to: REPLY_TO, subject: email.subject }, render(email));
  if (scheduledAt) message.scheduled_at = scheduledAt;
  const r = await resend('/emails', { method: 'POST', headers: { 'Idempotency-Key': key }, body: JSON.stringify(message) });
  if (!r.ok && r.status !== 409) throw new Error('send ' + type + ': ' + r.status + ' ' + (await r.text()).slice(0, 300)); // 409: already sent today
}

// Our recent emails to this address, newest first (looks through the last 500 sent).
async function recentEmails(to) {
  const found = [];
  let after = '';
  for (let page = 0; page < 5; page++) {
    const r = await resend('/emails?limit=100' + (after && '&after=' + after));
    if (!r.ok) throw new Error('list: ' + r.status + ' ' + (await r.text()).slice(0, 300));
    const list = await r.json();
    found.push(...list.data.filter((e) => (e.to || []).some((a) => a.toLowerCase() === to)));
    if (!list.has_more || !list.data.length) break;
    after = list.data[list.data.length - 1].id;
  }
  return found;
}

// One reminder per person, and none if they have already asked for a meeting.
// If the list can't be read this throws first, so nothing is scheduled that we couldn't cancel.
async function scheduleReminder(to, body) {
  const sent = await recentEmails(to);
  if (sent.some((e) => e.subject === SUBJECTS.reminder || e.subject === SUBJECTS.onboarding)) return;
  await sendEmail('reminder', to, body, new Date(Date.now() + REMINDER_DAYS * 86400000).toISOString());
}

async function cancelReminder(to) {
  const waiting = (await recentEmails(to)).filter((e) => e.subject === SUBJECTS.reminder && e.last_event === 'scheduled');
  for (const e of waiting) {
    const r = await resend('/emails/' + e.id + '/cancel', { method: 'POST' });
    if (!r.ok) throw new Error('cancel: ' + r.status + ' ' + (await r.text()).slice(0, 300));
  }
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

  // Both parts always run: a problem with the reminder never stops the reply, or the other way round.
  const attempt = async (job) => {
    try { await job; return true; } catch (e) { console.error('Resend', e.message); return false; }
  };
  const ok = await attempt(sendEmail(body.type, to, body));
  const reminder = await attempt(body.type === 'demo' ? scheduleReminder(to, body) : cancelReminder(to));
  return res.status(ok ? 200 : 502).json({ ok, reminder }); // reminder: false means the reminder step had an error
};
