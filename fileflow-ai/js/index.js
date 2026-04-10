/* ════════════════════════════════════════════════════════
   index.js — Landing Page Logic
   ════════════════════════════════════════════════════════ */
'use strict';

function init_landing() {
  initCounters();
  initPricingToggle();
  initFaq();
  initHeroCTA();
}

/* ── Animated counters (triggered on scroll) ─────────── */
function initCounters() {
  const nums = document.querySelectorAll('.stat-num');
  if (!nums.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el      = e.target;
      const target  = parseFloat(el.dataset.count);
      const suffix  = el.dataset.suffix || '';
      const decimal = parseInt(el.dataset.decimal || '0');
      let cur = 0;
      const duration = 1600;
      const step = target / (duration / 16);
      const tick = () => {
        cur = Math.min(cur + step, target);
        el.textContent = (decimal ? cur.toFixed(decimal) : Math.floor(cur)) + suffix;
        if (cur < target) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });

  nums.forEach(n => io.observe(n));
}

/* ── Pricing toggle (monthly / yearly) ──────────────── */
function initPricingToggle() {
  const toggle = document.getElementById('billing-toggle');
  if (!toggle) return;

  toggle.addEventListener('change', () => {
    const yearly = toggle.checked;
    document.querySelectorAll('.price-amount').forEach(el => {
      const from = parseFloat(el.textContent.replace('$', ''));
      const to   = yearly ? +el.dataset.yearly : +el.dataset.monthly;
      animatePrice(el, from, to);
    });
  });
}

function animatePrice(el, from, to) {
  let cur = from;
  const step = (to - from) / 10;
  const tick = () => {
    cur += step;
    const done = step > 0 ? cur >= to : cur <= to;
    el.textContent = '$' + Math.round(done ? to : cur);
    if (!done) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ── FAQ accordion ───────────────────────────────────── */
function initFaq() {
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const answer = btn.nextElementSibling;
      const isOpen = btn.classList.contains('open');

      // close all
      document.querySelectorAll('.faq-q.open').forEach(q => {
        q.classList.remove('open');
        q.nextElementSibling.classList.remove('open');
      });

      if (!isOpen) {
        btn.classList.add('open');
        answer.classList.add('open');
      }
    });
  });
}

/* ── Global toggleFaq (called from HTML onclick) ─────── */
window.toggleFaq = function(btn) {
  const answer = btn.nextElementSibling;
  const isOpen = btn.classList.contains('open');
  document.querySelectorAll('.faq-q.open').forEach(q => {
    q.classList.remove('open');
    q.nextElementSibling.classList.remove('open');
  });
  if (!isOpen) { btn.classList.add('open'); answer.classList.add('open'); }
};

/* ── Hero CTA pulse ──────────────────────────────────── */
function initHeroCTA() {
  const cta = document.getElementById('hero-cta');
  if (!cta) return;
  setTimeout(() => {
    cta.style.animation = 'pulseCta 2s ease-in-out 3';
  }, 2000);
}

/* ── Floating nav hamburger icon ─────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  const burger = document.getElementById('nav-burger');
  const menu   = document.getElementById('mobile-menu');
  if (burger && menu) {
    burger.addEventListener('click', () => {
      menu.classList.toggle('open');
      burger.classList.toggle('active');
    });
    document.addEventListener('click', e => {
      if (!burger.contains(e.target) && !menu.contains(e.target)) {
        menu.classList.remove('open');
        burger.classList.remove('active');
      }
    });
  }
});
