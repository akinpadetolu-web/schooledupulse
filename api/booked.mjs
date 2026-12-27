// Cal.com calls this when someone books or moves an onboarding meeting.
// Sends the confirmation with the Google Meet link, and cancels the waiting reminder.
// Needs CAL_WEBHOOK_SECRET (the secret typed into the Cal.com webhook) and RESEND_API_KEY in Vercel.
import crypto from 'node:crypto';
import email from './_email.js';

const EMAIL_FOR = { BOOKING_CREATED: 'booked', BOOKING_RESCHEDULED: 'moved' };

const reply = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

// Cal.com signs every message with the secret, so nobody else can send us fake bookings.
function isFromCal(raw, signature) {
  const expected = Buffer.from(crypto.createHmac('sha256', process.env.CAL_WEBHOOK_SECRET).update(raw).digest('hex'));
  const given = Buffer.from(signature || '');
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

function meetLink(p) {
  return [p.metadata && p.metadata.videoCallUrl, p.videoCallData && p.videoCallData.url, p.location]
    .find((u) => typeof u === 'string' && /^https:\/\/meet\.google\.com\/[\w-]+(\?[\w=&-]*)?$/.test(u)) || '';
}

export async function POST(request) {
  if (!process.env.CAL_WEBHOOK_SECRET || !process.env.RESEND_API_KEY) {
    console.error('CAL_WEBHOOK_SECRET or RESEND_API_KEY is not set');
    return reply(500, { ok: false });
  }
  const raw = await request.text();
  if (!isFromCal(raw, request.headers.get('x-cal-signature-256'))) return reply(401, { ok: false });

  let event;
  try { event = JSON.parse(raw); } catch (e) { return reply(400, { ok: false }); }
  const type = EMAIL_FOR[event.triggerEvent];
  if (!type) return reply(200, { ok: true, ignored: true }); // Cal.com's "Ping test" and other events

  const p = event.payload || {};
  const guest = (p.attendees || [])[0] || {};
  const to = String(guest.email || '').trim().toLowerCase();
  const when = email.localTime(p.startTime, guest.timeZone);
  if (!email.isEmail(to) || !when) return reply(400, { ok: false });

  const details = { name: guest.name, when, meetUrl: meetLink(p) };
  if (!details.meetUrl) console.error('Booking has no Google Meet link; check the event location in Cal.com');
  const ok = await email.attempt(email.sendEmail(type, to, details, null, p.uid + '|' + p.startTime)); // once per booking, even if Cal.com retries
  const reminder = await email.attempt(email.cancelReminder(to));
  return reply(ok ? 200 : 502, { ok, reminder });
}
