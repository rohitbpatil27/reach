/* ==========================================================================
   REACH — Scroll-Triggered Reveal Animations
   Uses IntersectionObserver for performant scroll-based reveals.
   ========================================================================== */

(function () {
  'use strict';

  // Skip if reduced motion is preferred
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Make all reveal elements visible immediately
    document.querySelectorAll('.reveal').forEach((el) => {
      el.classList.add('visible');
    });
    return;
  }

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.15,
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Stop observing once revealed
        revealObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observe all elements with .reveal class
  function initReveals() {
    const elements = document.querySelectorAll('.reveal');
    elements.forEach((el) => {
      revealObserver.observe(el);
    });
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initReveals);
  } else {
    initReveals();
  }
})();
