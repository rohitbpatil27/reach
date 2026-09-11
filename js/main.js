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

    contactForm.addEventListener('submit', async function (e) {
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

      // Set loading state
      submitBtn.disabled = true;
      submitBtn.classList.add('sending');
      submitBtn.innerHTML = 'Sending Strategy... <span class="btn-spinner">⟳</span>';
      if (formStatus) {
        formStatus.style.display = 'none';
        formStatus.className = 'form-status';
        formStatus.textContent = '';
      }

      try {
        const payload = {
          name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          company: companyInput ? companyInput.value.trim() || 'Not specified' : 'Not specified',
          message: messageInput.value.trim(),
          _subject: `New Growth Strategy Inquiry from ${nameInput.value.trim()}`,
          _template: 'table',
          _captcha: 'false'
        };

        const response = await fetch('https://formsubmit.co/ajax/reach4growth.hq@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok && (data.success === 'true' || data.success === true)) {
          submitBtn.classList.remove('sending');
          submitBtn.classList.add('sent');
          submitBtn.innerHTML = 'Strategy Sent ✓';

          if (formStatus) {
            formStatus.className = 'form-status success';
            formStatus.textContent = 'Thank you! Your request has been sent to reach4growth.hq@gmail.com. We will be in touch shortly.';
            formStatus.style.display = 'block';
          }

          // Reset form fields
          contactForm.reset();

          setTimeout(() => {
            submitBtn.classList.remove('sent');
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Submit Strategy <span class="btn-arrow">→</span>';
          }, 4000);
        } else {
          // Check if FormSubmit returned an activation notice or error
          const msg = data.message || '';
          if (msg.toLowerCase().includes('activation')) {
            submitBtn.classList.remove('sending');
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Activation Required';

            if (formStatus) {
              formStatus.className = 'form-status error';
              formStatus.textContent = 'A one-time activation email was sent to reach4growth.hq@gmail.com. Please click "Activate Form" in that email to receive inquiries.';
              formStatus.style.display = 'block';
            }
          } else {
            throw new Error(msg || 'Failed to send message.');
          }
        }
      } catch (err) {
        console.error('Submission error:', err);
        submitBtn.classList.remove('sending');
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Submit Strategy <span class="btn-arrow">→</span>';

        if (formStatus) {
          formStatus.className = 'form-status error';
          formStatus.textContent = 'Could not send inquiry online. Please email us directly at reach4growth.hq@gmail.com.';
          formStatus.style.display = 'block';
        }
      }
    });
  }

  // ---------- Initial scroll check ----------
  handleScroll();
})();
