/* The theatre behind the basketball on the home page. Loaded on the first click (see site.js).
   Plays an HLS film: the browser moves between four picture sizes as the connection changes. */

const STYLE = `
*{box-sizing:border-box;margin:0}
:host{color:#d6cec8;font:16px/1.5 Georgia,"Times New Roman",serif}
button{all:unset;cursor:pointer;-webkit-tap-highlight-color:transparent}
button:focus-visible,input:focus-visible{outline:1px solid #d6cec8;outline-offset:5px;border-radius:4px}
.house{outline:none;position:fixed;inset:0;overflow:hidden;background:#000;user-select:none;-webkit-user-select:none}
.room,.screen,.screen video{position:absolute;inset:0;width:100%;height:100%}
.screen{transform:translateY(-7%) scale(.62);transition:transform 3.4s cubic-bezier(.6,0,.2,1)}
.screen::before{content:"";position:absolute;inset:-14%;background:radial-gradient(closest-side,rgba(135,0,0,.30),transparent);transition:opacity 2s}
video{object-fit:contain;background:#000}
.drape,.top,.seats{position:absolute;pointer-events:none}
.drape{top:0;height:100%;width:51%;transition:transform 2.6s cubic-bezier(.65,0,.25,1)}
.left{left:0;transform-origin:0 0}.right{right:0;transform-origin:100% 0}
.top{top:0;left:0;width:100%;height:15%;transition:transform 3s cubic-bezier(.6,0,.2,1)}
.seats{bottom:0;left:0;width:100%;height:27%;transition:transform 3.2s cubic-bezier(.6,0,.2,1)}
.apart .left{transform:scaleX(.30)}.apart .right{transform:scaleX(.30)}
.close-up .screen{transform:none}.close-up .screen::before{opacity:0}
.close-up .left{transform:translateX(-110%) scaleX(.30)}.close-up .right{transform:translateX(110%) scaleX(.30)}
.close-up .top{transform:translateY(-110%)}.close-up .seats{transform:translateY(110%) scale(1.25)}
.ball{position:absolute;left:0;top:0;width:72px;height:72px;font-size:60px;line-height:72px;text-align:center;will-change:transform}
.ball.waiting{animation:wait 1.5s cubic-bezier(.3,0,.7,1) infinite alternate}
@keyframes wait{from{translate:0 0}to{translate:0 -26px}}
.bar{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:22px;padding:48px max(24px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(24px,env(safe-area-inset-left));background:linear-gradient(transparent,rgba(0,0,0,.85));opacity:0;transition:opacity .5s}
.leave{position:absolute;top:max(14px,env(safe-area-inset-top));right:max(16px,env(safe-area-inset-right));opacity:0;transition:opacity .5s}
.awake .bar,.awake .leave,.bar:has(:focus-visible),.leave:focus-visible{opacity:1}
.playing:not(.awake){cursor:none}
.bar button,.leave{width:40px;height:40px;display:grid;place-items:center;flex:none}
.bar button{margin:0 -8px}
svg{width:22px;height:22px;fill:none;stroke:#d6cec8;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.time{font-size:13px;font-variant-numeric:tabular-nums;opacity:.75;min-width:5.6em;text-align:right}
input{flex:1;min-width:0;appearance:none;-webkit-appearance:none;height:28px;background:none;cursor:pointer}
input::-webkit-slider-runnable-track{height:2px;background:linear-gradient(90deg,#b01010 var(--p,0%),#6a605c var(--p,0%),#6a605c var(--b,0%),#3a3533 var(--b,0%))}
input::-moz-range-track{height:2px;background:linear-gradient(90deg,#b01010 var(--p,0%),#6a605c var(--p,0%),#6a605c var(--b,0%),#3a3533 var(--b,0%))}
input::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:#d6cec8;margin-top:-5px}
input::-moz-range-thumb{width:12px;height:12px;border:0;border-radius:50%;background:#d6cec8}
.note{position:absolute;left:0;right:0;top:44%;text-align:center;padding:0 24px}
.note:empty{display:none}
.wait{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px;border:1.5px solid rgba(214,206,200,.6);border-left-color:transparent;border-radius:50%;opacity:0;pointer-events:none}
.close-up.waits .wait{opacity:1;transition:opacity .4s .8s;animation:turn 1.4s linear infinite}
@keyframes turn{to{rotate:360deg}}
@media (max-width:600px){.time{display:none}.bar{gap:16px}.screen{transform:translateY(-7%) scale(.86)}}
@media (prefers-reduced-motion:reduce){.screen,.drape,.top,.seats{transition-duration:.01s}.ball.waiting{animation:none}}`;

const PLAY = 'M8 5l11 7-11 7z', PAUSE = 'M8 5v14M16 5v14';
const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const PAGE = `<style>${STYLE}</style>
<div class="house" tabindex="-1">
  <div class="room">
    <div class="screen"><video playsinline preload="auto" aria-label="A film about basketball, drawn in pencil"></video></div>
    <canvas class="drape left"></canvas><canvas class="drape right"></canvas><canvas class="top"></canvas><canvas class="seats"></canvas>
  </div>
  <button class="ball" aria-label="Start the film" hidden>🏀</button>
  <i class="wait"></i>
  <p class="note" role="status"></p>
  <button class="leave" aria-label="Leave the theatre">${icon('M5 5l14 14M19 5 5 19')}</button>
  <div class="bar">
    <button class="play" aria-label="Play">${icon(PLAY)}</button>
    <input type="range" min="0" max="1000" value="0" aria-label="Position in the film">
    <span class="time"></span>
    <button class="mute" aria-label="Mute">${icon('M4 10v4h4l5 4V6L8 10z')}</button>
    <button class="full" aria-label="Full screen">${icon('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5')}</button>
  </div>
</div>`;
const SOUND = 'M4 10v4h4l5 4V6L8 10zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11', SILENT = 'M4 10v4h4l5 4V6L8 10zM17 9.5l5 5M22 9.5l-5 5';

/* ---- the room, drawn with the same strokes as the film ---- */
function paper(canvas) {
  const k = Math.min(devicePixelRatio || 1, 2), w = canvas.offsetWidth, h = canvas.offsetHeight, c = canvas.getContext('2d');
  canvas.width = w * k; canvas.height = h * k; c.scale(k, k); c.lineCap = 'round';
  return [c, w, h];
}
const some = (a, b) => a + Math.random() * (b - a);

function drape(canvas, side) {
  const [c, w, h] = paper(canvas), folds = Math.max(5, Math.round(w / 78)), f = w / folds;
  c.fillStyle = '#120000'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < folds; i++) {
    const g = c.createLinearGradient(i * f, 0, (i + 1) * f, 0);
    [[0, '#150000'], [.35, '#5c0000'], [.55, '#870000'], [.8, '#3a0000'], [1, '#0d0000']].forEach(s => g.addColorStop(...s));
    c.fillStyle = g; c.fillRect(i * f, 0, f + 1, h);
  }
  for (let i = 0; i < w * h / 420; i++) {                         // hatching
    const x = some(0, w), y = some(-20, h), u = (x / f) % 1, light = Math.max(0, 1 - Math.abs(u - .52) / .34), l = some(14, 46);
    c.strokeStyle = light > .55 && Math.random() < .10 ? `rgba(214,206,200,${.22 * light})` : Math.random() < .5 ? `rgba(0,0,0,${some(.15, .4)})` : `rgba(176,16,16,${.45 * light})`;
    c.lineWidth = some(.6, 1.5); c.beginPath(); c.moveTo(x, y); c.lineTo(x + l * .28, y - l); c.stroke();
  }
  const shade = c.createLinearGradient(0, 0, 0, h); shade.addColorStop(0, 'rgba(0,0,0,.55)'); shade.addColorStop(.3, 'rgba(0,0,0,0)'); shade.addColorStop(.75, 'rgba(0,0,0,.1)'); shade.addColorStop(1, 'rgba(0,0,0,.8)');
  c.fillStyle = shade; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(214,206,200,.35)'; c.lineWidth = 1.6; c.beginPath();
  for (let y = 0; y <= h; y += 24) c.lineTo((side ? 1.5 : w - 1.5) + some(-.8, .8), y); c.stroke();
}

function top(canvas) {
  const [c, w, h] = paper(canvas), n = Math.max(4, Math.round(w / 210)), s = w / n;
  for (let i = 0; i < n; i++) {
    const path = new Path2D(); path.moveTo(i * s, 0); path.lineTo((i + 1) * s, 0); path.lineTo((i + 1) * s, h * .45); path.quadraticCurveTo((i + .5) * s, h * 1.35, i * s, h * .45); path.closePath();
    const g = c.createRadialGradient((i + .5) * s, 0, 0, (i + .5) * s, 0, Math.max(h, s * .6)); g.addColorStop(0, '#2a0000'); g.addColorStop(.6, '#6a0000'); g.addColorStop(1, '#200000');
    c.save(); c.fillStyle = g; c.fill(path); c.clip(path);
    for (let j = 0; j < s * h / 170; j++) { const x = some(i * s, (i + 1) * s), y = some(0, h); c.strokeStyle = Math.random() < .6 ? 'rgba(0,0,0,.3)' : 'rgba(176,16,16,.4)'; c.lineWidth = some(.6, 1.4); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 7, y - 22); c.stroke(); }
    c.restore(); c.strokeStyle = 'rgba(214,206,200,.4)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(i * s, h * .45); c.quadraticCurveTo((i + .5) * s, h * 1.35, (i + 1) * s, h * .45); c.stroke();
  }
}

function seats(canvas) {
  const [c, w, h] = paper(canvas);
  [[.04, 58, .30], [.34, 84, .42], [.66, 118, .55]].forEach(([y, size, chalk], row) => {      // three rows, the nearest one last
    const n = Math.ceil(w / size) + 2, x0 = (w - n * size) / 2 + (row % 2) * size / 2;
    for (let i = -1; i < n; i++) {
      const x = x0 + i * size, t = h * y + 4, b = size * .90, r = size * .24, p = new Path2D();
      p.moveTo(x, h + 5); p.lineTo(x, t + r); p.quadraticCurveTo(x, t, x + r, t); p.lineTo(x + b - r, t); p.quadraticCurveTo(x + b, t, x + b, t + r); p.lineTo(x + b, h + 5);
      c.save(); c.fillStyle = ['#120000', '#0c0000', '#050000'][row]; c.fill(p); c.clip(p);
      for (let j = 0; j < size * 1.1; j++) { const u = x + some(0, b), v = t + some(0, 1) ** 2 * size * .9; c.strokeStyle = `rgba(135,0,0,${some(.1, .55) * (1 - (v - t) / size)})`; c.lineWidth = some(.6, 1.5); c.beginPath(); c.moveTo(u, v); c.lineTo(u + 6, v - 15); c.stroke(); }
      c.restore(); c.strokeStyle = `rgba(214,206,200,${chalk * .6})`; c.lineWidth = 1.4; c.stroke(p);
    }
  });
}

/* ---- the film ---- */
const kept = 'theatre-bandwidth';
function speed() {                                               // a first guess: the last visit, then what the browser knows
  try { const b = +sessionStorage.getItem(kept); if (b) return b; } catch (e) {}
  const n = navigator.connection; return n && n.downlink ? Math.min(n.downlink, 8) * 6e5 : 2e6;
}
async function smooth(contentType) {
  try { const r = await navigator.mediaCapabilities.decodingInfo({ type: 'media-source', video: { contentType, width: 1600, height: 900, bitrate: 3e6, framerate: 12 } }); return r.supported && r.smooth; } catch (e) { return false; }
}
async function load(film, url, fail) {
  const safari = /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);
  if (safari && film.canPlayType('application/vnd.apple.mpegurl')) { film.src = url; film.onerror = fail; return null; }   // Safari adapts by itself and keeps AirPlay
  const [{ default: Hls }, av1] = await Promise.all([import('./hls.min.mjs'), smooth('video/mp4; codecs="av01.0.08M.10"')]);
  if (!Hls.isSupported()) { if (film.canPlayType('application/vnd.apple.mpegurl')) film.src = url; else fail(); return null; }
  const hls = new Hls({ capLevelToPlayerSize: true, startFragPrefetch: true, maxBufferLength: 40, backBufferLength: 60, abrEwmaDefaultEstimate: speed(), abrEwmaDefaultEstimateMax: 8e6 });
  hls.on(Hls.Events.MANIFEST_PARSED, () => {
    const mine = l => /^av01/.test(l.videoCodec || '') === av1;      // one codec from start to end, so size changes are seamless
    if (hls.levels.some(mine)) for (let i = hls.levels.length - 1; i >= 0; i--) if (!mine(hls.levels[i])) hls.removeLevel(i);
    if (navigator.connection && navigator.connection.saveData) hls.autoLevelCapping = hls.levels.findIndex(l => l.height > 400);
  });
  let tries = 0;
  hls.on(Hls.Events.ERROR, (_, d) => {
    if (!d.fatal) return;
    if (tries++ > 2) { hls.destroy(); fail(); } else if (/^manifest/.test(d.details)) setTimeout(() => hls.loadSource(url), 800 * tries); else if (d.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError(); else setTimeout(() => hls.startLoad(), 800 * tries);
  });
  hls.loadSource(url); hls.attachMedia(film); return hls;
}

/* ---- the evening ---- */
let dialog;
export function open(from, wait) {
  if (dialog) return;
  dialog = document.createElement('dialog'); dialog.setAttribute('aria-label', 'Theatre');
  dialog.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;padding:0;background:#000';
  const host = document.createElement('div'), root = host.attachShadow({ mode: 'open' }); root.innerHTML = PAGE; dialog.append(host); document.body.append(dialog); dialog.showModal();
  const $ = s => root.querySelector(s), house = $('.house'), film = $('video'), seek = $('input'), ball = $('.ball'), note = $('.note');
  const scroll = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, timers = []; let nap, hls, gone = false, curtain = false;
  const later = (f, ms) => timers.push(setTimeout(f, calm ? Math.min(ms, 60) : ms));
  const draw = () => { drape($('.left'), 0); drape($('.right'), 1); top($('.top')); seats($('.seats')); };
  draw(); house.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 1 : 700 });

  const fail = () => { if (gone) return; house.classList.remove('waits'); note.textContent = 'The film did not load. Please try again in a moment.'; house.classList.add('awake'); };
  load(film, from.dataset.film, fail).then(h => { if (gone) h && h.destroy(); else hls = h; }, fail);

  const wake = () => { if (curtain && !house.classList.contains('close-up')) return; house.classList.add('awake'); clearTimeout(nap); nap = setTimeout(() => { if (!film.paused) house.classList.remove('awake'); }, 2400); };
  const start = () => { const p = film.play(); if (p) p.catch(() => { if (!gone) wake(); }); };
  const toggle = () => film.paused ? start() : film.pause();
  const mute = () => { film.muted = !film.muted; $('.mute path').setAttribute('d', film.muted ? SILENT : SOUND); $('.mute').setAttribute('aria-label', film.muted ? 'Unmute' : 'Mute'); };
  const jump = s => { film.currentTime = Math.max(0, Math.min((film.duration || 0) - .1, film.currentTime + s)); wake(); };
  const full = () => document.fullscreenElement ? document.exitFullscreen() : house.requestFullscreen ? house.requestFullscreen().catch(() => {}) : film.webkitEnterFullscreen && film.webkitEnterFullscreen();
  $('.mute path').setAttribute('d', SOUND);

  function show() {                                              // ball, curtain, film, close-up
    curtain = true; ball.classList.remove('waiting'); ball.disabled = true;
    const p = film.play(); if (p) p.catch(() => {}); film.pause();   // the click allows sound
    const box = from.getBoundingClientRect(), seen = box.width && !wait, w = innerWidth, h = innerHeight, x = w / 2 - 36, y = h * .80 - 36;
    const a = seen ? [box.left + box.width / 2 - 36, box.top + box.height / 2 - 36, .35] : [x, y, 1], at = (px, py, s, r) => `translate(${px}px,${py}px) scale(${s}) rotate(${r}deg)`;
    const up = 'cubic-bezier(.2,.6,.4,1)', down = 'cubic-bezier(.6,0,.8,.4)', m = (a[0] + x) / 2; ball.hidden = false;
    ball.animate([
      { transform: at(a[0], a[1], a[2], 0), easing: up }, { transform: at(m, Math.min(a[1], y) - h * .16, .75, 180), offset: .24, easing: down },
      { transform: at(x, y, 1, 330), offset: .46, easing: up }, { transform: at(x, y - h * .24, 1, 420), offset: .62, easing: down }, { transform: at(x, y, 1, 500), offset: .76, easing: up },
      { transform: at(x, y - h * .09, 1, 540), offset: .85, easing: down }, { transform: at(x, y, 1, 580), offset: .93, opacity: 1 }, { transform: at(x, y, 1, 580), opacity: 0 }
    ], { duration: calm ? 1 : 2300, fill: 'forwards' }).finished.then(() => { ball.hidden = true; }, () => {});
    later(() => house.classList.add('apart'), 1750); later(start, 3000); later(() => { house.classList.add('close-up'); }, 4600);
    house.focus({ preventScroll: true });
  }
  function leave() {
    if (gone) return; gone = true; timers.forEach(clearTimeout); clearTimeout(nap); film.pause();
    try { if (hls && hls.bandwidthEstimate) sessionStorage.setItem(kept, Math.round(hls.bandwidthEstimate)); } catch (e) {}
    if (document.fullscreenElement) document.exitFullscreen();
    house.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm ? 1 : 500, fill: 'forwards' }).finished.finally(() => {
      if (hls) hls.destroy(); film.removeAttribute('src'); film.load(); removeEventListener('resize', draw); document.documentElement.style.overflow = scroll;
      dialog.close(); dialog.remove(); dialog = null; from.focus({ preventScroll: true });
    });
  }

  const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  film.ontimeupdate = () => { const d = film.duration || 1, b = film.buffered, p = film.currentTime / d; seek.value = p * 1000; seek.style.setProperty('--p', p * 100 + '%'); seek.style.setProperty('--b', (b.length ? b.end(b.length - 1) / d * 100 : 0) + '%'); $('.time').textContent = film.duration ? `${clock(film.currentTime)} / ${clock(d)}` : ''; };
  film.onplay = film.onpause = () => { const on = !film.paused; house.classList.toggle('playing', on); $('.play path').setAttribute('d', on ? PAUSE : PLAY); $('.play').setAttribute('aria-label', on ? 'Pause' : 'Play'); if (curtain && house.classList.contains('close-up')) wake(); };
  film.onwaiting = () => house.classList.add('waits'); film.onplaying = film.onseeked = () => house.classList.remove('waits');
  film.onended = () => { house.classList.remove('close-up', 'awake'); later(() => house.classList.remove('apart'), 1500); later(leave, 4600); };
  seek.oninput = () => { film.currentTime = seek.value / 1000 * (film.duration || 0); };
  let asleep = false; house.addEventListener('pointerdown', e => { asleep = e.pointerType !== 'mouse' && !house.classList.contains('awake'); }, true);
  film.onclick = () => { if (!asleep) toggle(); };          // on a phone the first tap only brings the controls
  $('.play').onclick = toggle; $('.mute').onclick = mute; $('.full').onclick = full; $('.leave').onclick = leave; ball.onclick = show;
  ['pointermove', 'pointerdown'].forEach(e => house.addEventListener(e, wake));
  dialog.addEventListener('cancel', e => { e.preventDefault(); leave(); });
  dialog.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return; const t = root.activeElement;
    if (e.key === ' ' && !(t && t.tagName === 'BUTTON')) { e.preventDefault(); toggle(); } else if (e.key === 'm') mute(); else if (e.key === 'f') full();
    else if (e.key === 'ArrowLeft' && t !== seek) jump(-5); else if (e.key === 'ArrowRight' && t !== seek) jump(5); else if (e.key === 'Tab') wake();
  });
  addEventListener('resize', draw);
  if (wait) { ball.hidden = false; ball.style.left = 'calc(50% - 36px)'; ball.style.top = 'calc(80% - 36px)'; ball.classList.add('waiting'); ball.focus({ preventScroll: true }); ball.onclick = () => { ball.style.left = ball.style.top = 0; show(); }; } else show();
}
