// Emails sent after someone submits the demo or onboarding form:
//   demo form:       the demo link now, plus one reminder to book, scheduled for later
//   onboarding form: confirms we have the request, and cancels the waiting reminder
// Runs on Vercel. Needs the RESEND_API_KEY environment variable with "Full access"
// (needed to find and cancel reminders); never put the key in this file.
const { sendEmail, scheduleReminder, cancelReminder, isEmail, attempt } = require('./_email.js');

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
  if (!isEmail(to)) return res.status(400).json({ ok: false });
  if (body.type !== 'demo' && body.type !== 'onboarding') return res.status(400).json({ ok: false });

  if (!process.env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not set');
    return res.status(500).json({ ok: false });
  }

  // Both parts always run: a problem with the reminder never stops the reply, or the other way round.
  const ok = await attempt(sendEmail(body.type, to, body));
  const reminder = await attempt(body.type === 'demo' ? scheduleReminder(to, body) : cancelReminder(to));
  return res.status(ok ? 200 : 502).json({ ok, reminder }); // reminder: false means the reminder step had an error
};
