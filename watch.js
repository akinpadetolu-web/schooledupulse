// Step 2: the recorded demo. Visitors who skipped the form are sent to it first,
// unless they came from the link in our reply email.
if (!sessionStorage.getItem('demoVisitor') && new URLSearchParams(location.search).get('from') !== 'email') location.replace('demo.html');

function showVideo(url) {
  var frame = document.getElementById('videoFrame');
  var yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
  var vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/(\w+))?/);
  var el;
  frame.textContent = '';
  if (yt || vimeo) {
    el = document.createElement('iframe');
    el.src = yt ? 'https://www.youtube-nocookie.com/embed/' + yt[1] + '?rel=0'
      : 'https://player.vimeo.com/video/' + vimeo[1] + (vimeo[2] ? '?h=' + vimeo[2] : '');
    el.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    el.allowFullscreen = true;
    el.title = 'SchoolEduPulse demo video';
  } else if (url) {
    el = document.createElement('video');
    el.src = url;
    el.controls = true;
    el.playsInline = true;
    el.preload = 'metadata';
  } else {
    el = document.createElement('p');
    el.textContent = 'The demo video isn\'t available yet. You can still book a meeting below.';
  }
  frame.appendChild(el);
}
showVideo(DEMO_VIDEO);

if (BOOKING_URL) document.getElementById('bookLink').href = BOOKING_URL;
