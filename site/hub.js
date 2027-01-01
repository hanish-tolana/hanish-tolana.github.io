// The home page: find an app by the job, light the page in that app's colours, and play its film.
import { initFx, initSegmented } from './fx.js';
import { findJobs } from './finder.js';

initFx();
const $ = (id) => document.getElementById(id);
const root = document.documentElement;

// ---------------------------------------------------------------- the finder
const FIRST = 6;
const list = $('jobs');
const input = $('find');
const more = $('all-jobs');
const jobs = [...list.children].map((el) => ({
  el, label: el.querySelector('b').textContent, app: el.querySelector('small').textContent, words: el.dataset.words,
}));
let showAll = false;

function draw() {
  const typed = input.value.trim();
  const found = findJobs(jobs, typed);
  const shown = typed || showAll ? found : found.slice(0, FIRST);
  list.append(...shown.map((j) => j.el));
  for (const j of jobs) j.el.hidden = !shown.includes(j);
  list.scrollTop = 0;
  $('none').hidden = found.length > 0;
  more.hidden = Boolean(typed);
  $('found').textContent = !typed ? '' : found.length ? `${found.length} ${found.length === 1 ? 'match' : 'matches'}. First: ${found[0].label}, with ${found[0].app}.` : 'Nothing matches.';
  tint(typed && found.length ? found[0].el.dataset.app : null);
}
more.addEventListener('click', () => {
  showAll = !showAll;
  more.setAttribute('aria-expanded', String(showAll));
  more.textContent = showAll ? 'Show fewer' : 'Show all';
  draw();
});
input.addEventListener('input', draw);

const links = () => [...list.querySelectorAll('li:not([hidden]) a')];
$('finder').addEventListener('keydown', (e) => {
  const all = links();
  const at = all.indexOf(document.activeElement);
  if (e.key === 'Enter' && e.target === input && input.value.trim() && all[0]) all[0].click();
  else if (e.key === 'ArrowDown' && all.length) all[Math.min(at + 1, all.length - 1)].focus();
  else if (e.key === 'ArrowUp' && at >= 0) (at ? all[at - 1] : input).focus();
  else return;
  e.preventDefault();
});
addEventListener('keydown', (e) => {
  const typing = e.target instanceof Element && e.target.closest('input, textarea, select');
  const search = (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) || ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k');
  if (!search || document.querySelector('dialog[open]')) return;
  e.preventDefault();
  input.focus();
  input.select();
});

// ---------------------------------------------------------------- the light: pointing at an app gives the page its colours
function tint(app) {
  if (app) root.dataset.app = app;
  else delete root.dataset.app;
}
const appOf = (t) => (t instanceof Element ? t.closest('[data-app]:not(html)')?.dataset.app : null);
const resting = () => (input.value.trim() ? list.querySelector('li:not([hidden])')?.dataset.app : null);
for (const type of ['pointerover', 'focusin']) {
  document.addEventListener(type, (e) => {
    if (e.pointerType === 'touch') return;
    tint(appOf(e.target) || resting());
  });
}
// On a phone there is no pointer: the card in the middle of the screen sets the colours.
if (matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) tint(e.target.dataset.app);
      else if (root.dataset.app === e.target.dataset.app) tint(resting());
    }
  }, { rootMargin: '-45% 0px -45% 0px' });
  document.querySelectorAll('.app-card').forEach((c) => seen.observe(c));
}

// ---------------------------------------------------------------- the films
const sheet = $('film');
const stage = $('film-stage');
document.querySelectorAll('.shot[data-film]').forEach((link) => {
  link.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button || !sheet.showModal) return; // open the app's page in a new tab as asked
    e.preventDefault();
    const base = link.dataset.film;
    const video = document.createElement('video');
    Object.assign(video, { controls: true, autoplay: true, playsInline: true, src: `${base}explainer.mp4`, poster: `${base}explainer-poster.jpg` });
    const track = document.createElement('track');
    Object.assign(track, { kind: 'captions', srclang: 'en', label: 'English', src: `${base}explainer.vtt` }); // off at first: the films show their words themselves
    video.append(track);
    video.setAttribute('aria-label', link.getAttribute('aria-label'));
    stage.replaceChildren(video);
    sheet.dataset.app = link.closest('.app-card').dataset.app;
    $('film-title').textContent = link.dataset.name;
    $('film-open').href = link.dataset.open;
    $('film-open').textContent = link.dataset.openLabel;
    sheet.showModal();
  });
});
sheet.addEventListener('close', () => {
  const video = stage.querySelector('video');
  if (!video) return;
  video.pause();
  video.removeAttribute('src'); // taking the player away is not enough: the browser would go on downloading the film
  video.load();
  stage.replaceChildren();
});
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
$('film-close').addEventListener('click', () => sheet.close());

// ---------------------------------------------------------------- light and dark (all the apps share this choice)
const theme = $('theme');
const mark = () => theme.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.value === window.appTheme.get())));
mark();
initSegmented(theme, (value) => window.appTheme.set(value));

draw();
