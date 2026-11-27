'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2500); };

/* ---------- Missing images -> grey placeholder ---------- */
const fallback = i => { i.removeAttribute('src'); i.classList.add('ph'); };
$$('img[src^="images/"]').forEach(i => {
  i.addEventListener('error', () => fallback(i));
  if (i.complete && i.naturalWidth === 0) fallback(i);
});

/* ---------- Router: show one <section> at a time ---------- */
const pageNames = $$('.page').map(s => s.dataset.page);
function show() {
  let p = location.hash.slice(1);
  if (!pageNames.includes(p)) p = 'home';
  $$('.page').forEach(s => s.classList.toggle('on', s.dataset.page === p));
  $$('#menu a').forEach(a => a.classList.toggle('on', a.dataset.p === p));
  $('#menu').classList.remove('open');
  window.scrollTo(0, 0);
  if (p === 'home') countUp();
}

/* ---------- Home: counters ---------- */
function countUp() {
  $$('[data-n]').forEach(b => {
    const end = +b.dataset.n, step = Math.ceil(end / 50); let n = 0;
    const t = setInterval(() => { n = Math.min(n + step, end); b.textContent = n; if (n >= end) clearInterval(t); }, 25);
  });
}

/* ---------- Gallery: lightbox ---------- */
$$('.gal .photo').forEach(i => i.addEventListener('click', () => {
  if (!i.getAttribute('src')) return;
  $('#lightbox img').src = i.src; $('#lightbox').classList.add('on');
}));
$('#lightbox').addEventListener('click', e => e.currentTarget.classList.remove('on'));

/* ---------- Donate ---------- */
let amount = 0;
const custom = $('#customIn');
$$('.amt').forEach(b => b.addEventListener('click', () => {
  $$('.amt').forEach(x => x.classList.remove('sel')); b.classList.add('sel');
  amount = +b.dataset.v; custom.style.display = 'none'; custom.value = '';
}));
$('#customBtn').addEventListener('click', () => {
  $$('.amt').forEach(x => x.classList.remove('sel')); amount = 0;
  custom.style.display = 'block'; custom.focus();
});
$('#donateNow').addEventListener('click', () => {
  const v = custom.style.display === 'block' ? +custom.value : amount;
  if (!v || v < 1) return toast('Please choose a donation amount');
  toast(`Thank you! You chose to donate $${v}`);
});

/* ---------- Contact form ---------- */
$('#contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  const checks = { name: v => v.trim(), email: v => /^\S+@\S+\.\S+$/.test(v), msg: v => v.trim() };
  let ok = true;
  for (const n in checks) {
    const el = f.elements[n], good = !!checks[n](el.value);
    el.nextElementSibling.style.display = good ? 'none' : 'block';
    ok = ok && good;
  }
  if (ok) { f.reset(); toast('Message sent! We will reply within 24-48 hours.'); }
});

/* ---------- Nav / search ---------- */
$('#burger').addEventListener('click', () => $('#menu').classList.toggle('open'));
$('#search').addEventListener('submit', e => {
  e.preventDefault();
  const q = $('#q').value.trim().toLowerCase(); if (!q) return;
  const hit = $$('.page').find(s => s.dataset.page.includes(q) || s.textContent.toLowerCase().includes(q));
  if (hit) { location.hash = hit.dataset.page; $('#q').value = ''; } else toast('No results found');
});

window.addEventListener('hashchange', show);
show();
