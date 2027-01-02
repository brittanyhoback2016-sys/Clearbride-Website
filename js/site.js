// Header border once you scroll
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Phone menu
const mb = document.getElementById('menu-btn'), mn = document.getElementById('mnav');
if (mb && mn) mb.addEventListener('click', () => {
  const open = mn.classList.toggle('open');
  mb.setAttribute('aria-expanded', open ? 'true' : 'false');
  mb.textContent = open ? '✕' : '☰';
});

// Gentle reveal as sections come into view
const els = document.querySelectorAll('.rv');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => io.observe(el));
} else { els.forEach(el => el.classList.add('in')); }

// Theme rail arrows
const rail = document.getElementById('rail');
if (rail) document.querySelectorAll('.rail-btn').forEach(b => b.addEventListener('click', () => {
  const step = rail.querySelector('.theme').getBoundingClientRect().width + 22;
  rail.scrollBy({ left: step * 2 * Number(b.dataset.dir), behavior: 'smooth' });
}));

// Theme videos: play only what's on screen, never when motion is turned off
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const play = v => { if (still) return; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
if ('IntersectionObserver' in window) {
  const vo = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (v.classList.contains('dv') && (!v.classList.contains('on') || exploring)) return;
    if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; play(v); } else v.pause();
  }), { threshold: 0.35 });
  document.querySelectorAll('video.tv, video.dv').forEach(v => vo.observe(v));
}
// Big theme video: watch it play, or scroll the sample site yourself
const dvMode = document.querySelector('.dv-mode');
let exploring = false;
const dvOn = () => document.querySelector('video.dv.on');
const dvFrac = v => { // where the recording is on the page: 3s still, 34s eased scroll, then the bottom
  const t = v ? v.currentTime : 0; if (t <= 3) return 0; if (t >= 37) return 1;
  return 0.5 - 0.5 * Math.cos(Math.PI * (t - 3) / 34);
};
const explore = on => {
  const v = dvOn(); if (!v) return;
  const dx = document.querySelector('.dx[data-k="' + v.dataset.k + '"]');
  exploring = on;
  document.querySelectorAll('.dx').forEach(d => { d.hidden = !(on && d === dx); });
  if (dvMode) { dvMode.textContent = on ? 'Watch it play' : 'Scroll it yourself'; dvMode.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  if (on && dx) {
    const img = dx.querySelector('img'); const f = dvFrac(v);
    const go = () => { dx.scrollTop = f * (dx.scrollHeight - dx.clientHeight); };
    if (!img.getAttribute('src')) { img.addEventListener('load', go, { once: true }); img.src = img.dataset.src; } else go();
    v.pause(); dx.focus({ preventScroll: true });
  } else if (!on) play(v);
};
if (dvMode) dvMode.addEventListener('click', () => explore(!exploring));
document.querySelectorAll('video.dv').forEach(v => v.addEventListener('click', () => { if (!exploring) explore(true); }));
document.querySelectorAll('.desk-tabs .dt').forEach(btn => btn.addEventListener('click', () => {
  if (exploring) explore(false);
  document.querySelectorAll('.desk-tabs .dt').forEach(b => { b.classList.toggle('on', b === btn); b.setAttribute('aria-selected', b === btn ? 'true' : 'false'); });
  document.querySelectorAll('video.dv').forEach(v => { const on = v.dataset.k === btn.dataset.k; v.classList.toggle('on', on); if (on) { v.preload = 'auto'; v.currentTime = 0; play(v); } else v.pause(); });
}));

// Theme gallery filters
const fbtns = document.querySelectorAll('.filters .dt');
if (fbtns.length) fbtns.forEach(btn => btn.addEventListener('click', () => {
  const f = btn.dataset.f;
  fbtns.forEach(b => { b.classList.toggle('on', b === btn); b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
  document.querySelectorAll('.gcard').forEach(c => { c.hidden = !(f === 'all' || c.dataset.tone === f); });
}));

const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
