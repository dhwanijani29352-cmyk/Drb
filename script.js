/* =========================================================
   SCRIPT.JS - Vanilla JavaScript, no dependencies
   Features: loader, theme toggle, typing animation, scroll
   reveal, animated counters, active nav, scroll progress,
   back-to-top, mobile menu, ripple, lightbox, contact form.
   ========================================================= */

(function () {
  'use strict';

  /* ---------- Configuration: edit these to customise ---------- */
  const CONFIG = {
    typingPhrases: [
      'Physiotherapy educator and researcher',
      'Musculoskeletal rehabilitation specialist',
      'Mentor to the next generation of physiotherapists'
    ],
    typingSpeed: 70,        // ms per character when typing
    typingDelete: 40,       // ms per character when deleting
    typingPause: 1800,      // ms to pause on a full phrase
    counterDuration: 1600   // ms for counters to finish
  };

  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

  /* ---------- 1. Loading screen ---------- */
  function hideLoader() {
    const loader = $('#loader');
    if (!loader) return;
    setTimeout(() => {
      loader.classList.add('hide');
      loader.setAttribute('aria-hidden', 'true');
    }, 600);
  }

  /* ---------- 2. Theme toggle (dark / light) ---------- */
  function initTheme() {
    const root = document.documentElement;
    const btn = $('#theme-toggle');
    if (!btn) return;
    const icon = btn.querySelector('i');

    // Use saved preference, otherwise follow system setting
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) { /* storage blocked */ }
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));

    btn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
    });

    function applyTheme(mode) {
      root.setAttribute('data-theme', mode);
      if (icon) icon.className = mode === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
      btn.setAttribute('aria-label', mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }

  /* ---------- 3. Typing animation in hero ---------- */
  function initTyping() {
    const el = $('#typed-text');
    if (!el) return;
    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function tick() {
      const phrase = CONFIG.typingPhrases[phraseIndex];
      el.textContent = deleting ? phrase.slice(0, charIndex--) : phrase.slice(0, charIndex++);

      let delay = deleting ? CONFIG.typingDelete : CONFIG.typingSpeed;
      if (!deleting && charIndex > phrase.length) {
        delay = CONFIG.typingPause;
        deleting = true;
      } else if (deleting && charIndex < 0) {
        deleting = false;
        charIndex = 0;
        phraseIndex = (phraseIndex + 1) % CONFIG.typingPhrases.length;
        delay = 400;
      }
      setTimeout(tick, delay);
    }
    tick();
  }

  /* ---------- 4. Scroll reveal (IntersectionObserver) ---------- */
  function initReveal() {
    const items = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(i => i.classList.add('visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(i => io.observe(i));
  }

  /* ---------- 5. Animated counters ---------- */
  function initCounters() {
    const counters = $$('.stat-num[data-target]');
    if (!counters.length || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(c => io.observe(c));

    function animateCounter(el) {
      const target = parseInt(el.dataset.target, 10) || 0;
      const start = performance.now();
      function step(now) {
        const progress = Math.min((now - start) / CONFIG.counterDuration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
  }

  /* ---------- 6. Active nav highlight ---------- */
  function initActiveNav() {
    const links = $$('.nav-links a[href^="#"]');
    const sections = links
      .map(a => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);
    if (!sections.length || !('IntersectionObserver' in window)) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => io.observe(s));
  }

  /* ---------- 7. Header shadow, scroll progress, back-to-top ---------- */
  function initScrollEffects() {
    const header = $('#site-header');
    const bar = $('#scroll-progress');
    const toTop = $('#back-to-top');

    function onScroll() {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (header) header.classList.toggle('scrolled', y > 20);
      if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
      if (toTop) toTop.classList.toggle('show', y > 500);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }
  }

  /* ---------- 8. Mobile menu ---------- */
  function initMobileMenu() {
    const btn = $('#menu-toggle');
    const menu = $('#nav-links');
    if (!btn || !menu) return;

    btn.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      btn.querySelector('i').className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
    });
    // Close menu after choosing a link
    $$('a', menu).forEach(a => a.addEventListener('click', () => {
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      btn.querySelector('i').className = 'fa-solid fa-bars';
    }));
  }

  /* ---------- 9. Ripple effect on buttons ---------- */
  function initRipple() {
    $$('.ripple').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const dot = document.createElement('span');
        dot.className = 'ripple-dot';
        dot.style.width = dot.style.height = size + 'px';
        dot.style.left = (e.clientX - rect.left - size / 2) + 'px';
        dot.style.top = (e.clientY - rect.top - size / 2) + 'px';
        btn.appendChild(dot);
        setTimeout(() => dot.remove(), 650);
      });
    });
  }

  /* ---------- 10. Lightbox for gallery ---------- */
  function initLightbox() {
    const box = $('#lightbox');
    if (!box) return;
    const img = $('img', box);
    const closeBtn = $('.lightbox-close', box);

    $$('[data-lightbox]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        img.src = link.getAttribute('href');
        img.alt = link.querySelector('img') ? link.querySelector('img').alt : '';
        box.hidden = false;
        closeBtn.focus();
      });
    });

    function close() {
      box.hidden = true;
      img.src = '';
    }
    closeBtn.addEventListener('click', close);
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) close(); });
  }

  /* ---------- 11. Contact form (front-end validation only) ---------- */
  function initContactForm() {
    const form = $('#contact-form');
    if (!form) return;
    const status = $('#form-status');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        status.textContent = 'Please complete the required fields with a valid email.';
        status.style.color = '#dc2626';
        form.reportValidity();
        return;
      }
      // PLACEHOLDER: connect this to a real service (Formspree, Netlify Forms, etc.)
      status.style.color = '';
      status.textContent = 'Thank you. Your message is ready to send once the form is connected to a service.';
      form.reset();
    });
  }

  /* ---------- 12. Footer year ---------- */
  function setYear() {
    const y = $('#year');
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    hideLoader();
    initTheme();
    initTyping();
    initReveal();
    initCounters();
    initActiveNav();
    initScrollEffects();
    initMobileMenu();
    initRipple();
    initLightbox();
    initContactForm();
    setYear();
  });
})();
