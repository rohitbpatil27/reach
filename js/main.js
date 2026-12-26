/* ==========================================================================
   REACH — Main Script
   Navigation, smooth scroll, mobile menu, form handling.
   ========================================================================== */

(function () {
  'use strict';

  // ---------- Elements ----------
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobile-nav');
  const navLinks = document.querySelectorAll('[data-nav]');
  const mobileNavLinks = document.querySelectorAll('[data-mobile-nav]');
  const contactForm = document.getElementById('contact-form');
  const sections = document.querySelectorAll('.section[id]');

  // ---------- Navbar Scroll Effect ----------
  let lastScroll = 0;
  let ticking = false;

  function handleScroll() {
    const scrollY = window.scrollY;

    // Glass effect on scroll
    if (scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Active section highlighting
    let current = '';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 120;
      const sectionHeight = section.offsetHeight;
      if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });

    lastScroll = scrollY;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(handleScroll);
      ticking = true;
    }
  }, { passive: true });

  // ---------- Mobile Menu ----------
  function toggleMobileMenu() {
    const isOpen = hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeMobileMenu() {
    hamburger.classList.remove('open');
    mobileNav.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', toggleMobileMenu);

  mobileNavLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeMobileMenu();
    });
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
      closeMobileMenu();
    }
  });

  // ---------- Smooth Scroll for all anchor links ----------
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      const target = document.querySelector(targetId);
      if (target) {
        const offset = 80; // navbar height
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ---------- Contact Form ----------
  if (contactForm) {
    const nameInput = document.getElementById('form-name');
    const emailInput = document.getElementById('form-email');
    const messageInput = document.getElementById('form-message');
    const submitBtn = document.getElementById('btn-submit');

    function showError(inputId) {
      const errorEl = document.getElementById('error-' + inputId);
      if (errorEl) errorEl.classList.add('visible');
    }

    function clearError(inputId) {
      const errorEl = document.getElementById('error-' + inputId);
      if (errorEl) errorEl.classList.remove('visible');
    }

    function validateEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // Clear errors on input
    [nameInput, emailInput, messageInput].forEach((input) => {
      if (input) {
        input.addEventListener('input', () => {
          clearError(input.name);
        });
      }
    });

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      let valid = true;

      // Validate name
      if (!nameInput.value.trim()) {
        showError('name');
        valid = false;
      }

      // Validate email
      if (!emailInput.value.trim() || !validateEmail(emailInput.value.trim())) {
        showError('email');
        valid = false;
      }

      // Validate message
      if (!messageInput.value.trim()) {
        showError('message');
        valid = false;
      }

      if (!valid) return;

      const companyInput = document.getElementById('form-company');
      const formStatus = document.getElementById('form-status');

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const company = companyInput ? companyInput.value.trim() || 'Not specified' : 'Not specified';
      const message = messageInput.value.trim();

      const whatsappText = [
        "Hi REACH! I'd like to discuss a growth strategy.",
        '',
        `*Name:* ${name}`,
        `*Email:* ${email}`,
        `*Company:* ${company}`,
        `*Message:* ${message}`
      ].join('\n');

      const encodedText = encodeURIComponent(whatsappText);
      const whatsappUrl = `https://wa.me/919036248059?text=${encodedText}`;
      const secondaryWhatsappUrl = `https://wa.me/919738439920?text=${encodedText}`;

      // Open WhatsApp synchronously in submit handler so browsers don't block the popup
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      submitBtn.classList.add('sent');
      submitBtn.innerHTML = 'Opening WhatsApp ✓';

      if (formStatus) {
        formStatus.className = 'form-status success';
        formStatus.textContent = 'Redirecting to WhatsApp... ';

        const primaryLink = document.createElement('a');
        primaryLink.href = whatsappUrl;
        primaryLink.target = '_blank';
        primaryLink.rel = 'noopener noreferrer';
        primaryLink.textContent = 'Open (+91 90362 48059)';
        primaryLink.style.textDecoration = 'underline';
        primaryLink.style.color = 'inherit';
        formStatus.appendChild(primaryLink);

        formStatus.appendChild(document.createTextNode(' · '));

        const secondaryLink = document.createElement('a');
        secondaryLink.href = secondaryWhatsappUrl;
        secondaryLink.target = '_blank';
        secondaryLink.rel = 'noopener noreferrer';
        secondaryLink.textContent = 'Message (+91 97384 39920)';
        secondaryLink.style.textDecoration = 'underline';
        secondaryLink.style.color = 'inherit';
        formStatus.appendChild(secondaryLink);

        formStatus.style.display = 'block';
      }

      contactForm.reset();

      setTimeout(() => {
        submitBtn.classList.remove('sent');
        submitBtn.innerHTML = 'Send via WhatsApp <span class="btn-arrow">→</span>';
      }, 4000);
    });
  }

  // ---------- Initial scroll check ----------
  handleScroll();
})();
