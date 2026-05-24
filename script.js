/* ══════════════════════════════════════════════════════════
   PORTFOLIO — script.js
   Typing animation · Scroll fade-in · Nav active state
   ══════════════════════════════════════════════════════════ */

'use strict';

/* ── TYPING ANIMATION ──────────────────────────────────── */
const ROLES = [
  'Senior Software Engineer',
  '.NET & Vue.js Developer',
  'Full Stack Engineer',
  'Product-minded Engineer',
];

const typedEl  = document.querySelector('.hero__typed');
let roleIndex  = 0;
let charIndex  = 0;
let isDeleting = false;

function typeLoop() {
  if (!typedEl) return;

  const current = ROLES[roleIndex];

  if (!isDeleting) {
    typedEl.textContent = current.slice(0, charIndex + 1);
    charIndex++;
    if (charIndex === current.length) {
      // Pause at full word, then start deleting
      setTimeout(() => { isDeleting = true; typeLoop(); }, 2200);
      return;
    }
  } else {
    typedEl.textContent = current.slice(0, charIndex - 1);
    charIndex--;
    if (charIndex === 0) {
      isDeleting = false;
      roleIndex  = (roleIndex + 1) % ROLES.length;
      setTimeout(typeLoop, 500);
      return;
    }
  }

  setTimeout(typeLoop, isDeleting ? 42 : 85);
}

// Start after hero animations have played
setTimeout(typeLoop, 1300);

/* ── SCROLL FADE-IN ────────────────────────────────────── */
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // fire once
      }
    });
  },
  { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
);

document.querySelectorAll('[data-animate]').forEach((el) => observer.observe(el));

/* ── NAV: scrolled class + active section highlight ───── */
const nav      = document.getElementById('nav');
const sections = Array.from(document.querySelectorAll('section[id]'));
const navLinks = Array.from(document.querySelectorAll('.nav__links a'));

function onScroll() {
  // Scrolled class for border fade-in
  nav.classList.toggle('scrolled', window.scrollY > 30);

  // Active section detection
  let current = '';
  sections.forEach((sec) => {
    if (window.scrollY >= sec.offsetTop - 120) {
      current = sec.id;
    }
  });

  navLinks.forEach((a) => {
    const isActive = a.getAttribute('href') === `#${current}`;
    a.classList.toggle('is-active', isActive);
  });
}

window.addEventListener('scroll', onScroll, { passive: true });
onScroll(); // run once on load

/* ── MOBILE NAV ────────────────────────────────────────── */
const burger    = document.querySelector('.nav__burger');
const mobileNav = document.querySelector('.nav__mobile');

burger?.addEventListener('click', () => {
  const isOpen = burger.getAttribute('aria-expanded') === 'true';
  burger.setAttribute('aria-expanded', String(!isOpen));
  mobileNav.classList.toggle('open', !isOpen);
});

// Close on link click
document.querySelectorAll('[data-close]').forEach((link) => {
  link.addEventListener('click', () => {
    burger.setAttribute('aria-expanded', 'false');
    mobileNav.classList.remove('open');
  });
});

// Close on outside click
document.addEventListener('click', (e) => {
  if (!nav.contains(e.target)) {
    burger?.setAttribute('aria-expanded', 'false');
    mobileNav?.classList.remove('open');
  }
});

/* ── SMOOTH SCROLL with nav offset ────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const navH   = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 64;
    const top    = target.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ── PROFILE PHOTO GLITCH STRIPS ──────────────────────── */
(function () {
  const wrap = document.getElementById('heroPhotoWrap');
  if (!wrap) return;
  const src = wrap.dataset.src;
  if (!src) return;

  // Only build strips once the image has loaded (so we know it exists)
  const probe = new Image();
  probe.onload = buildStrips;
  probe.onerror = function () {}; // silently skip if photo missing
  probe.src = src;

  function buildStrips() {
    const N = 24; // number of vertical strips
    const pct = 100 / N;

    // Seed a simple pseudo-random sequence for consistent layout
    let seed = 42;
    function rand() { seed = (seed * 1664525 + 1013904223) & 0xffffffff; return (seed >>> 0) / 0xffffffff; }

    for (let i = 0; i < N; i++) {
      const strip = document.createElement('div');
      strip.className = 'glitch-strip';

      const x1 = i * pct;
      const x2 = (i + 1) * pct;
      // Random vertical displacement — centre strips displaced less
      const centre = Math.abs(i - N / 2) / (N / 2); // 0 at centre, 1 at edges
      const maxShift = 6 + centre * 28;
      const shiftY = (rand() - 0.5) * 2 * maxShift;

      strip.style.cssText = [
        `background-image: url('${src}')`,
        `clip-path: inset(0 ${(100 - x2).toFixed(3)}% 0 ${x1.toFixed(3)}%)`,
        `transform: translateY(${shiftY.toFixed(2)}px)`,
      ].join(';');

      wrap.appendChild(strip);
    }
    wrap.classList.add('strips-ready');
  }
}());

/* ── HOBBY CAROUSEL (auto-advance) ───────────────────────────────────────── */
(function () {
  const slides   = Array.from(document.querySelectorAll('.hobby-slide'));
  const bar      = document.querySelector('.hobby-progress__bar');
  const INTERVAL = 2200; // ms per slide
  let current    = 0;
  let timer;

  function goTo(index) {
    slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
    current = index;
    // Animate progress bar
    if (bar) {
      bar.style.transition = 'none';
      bar.style.width = '0%';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        bar.style.transition = `width ${INTERVAL}ms linear`;
        bar.style.width = '100%';
      }));
    }
  }

  function next() {
    goTo((current + 1) % slides.length);
  }

  function start() {
    clearInterval(timer);
    timer = setInterval(next, INTERVAL);
  }

  goTo(0);
  start();
}());
