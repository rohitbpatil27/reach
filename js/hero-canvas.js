/* ==========================================================================
   REACH — Hero Canvas: Parametric Particle Network Animation
   ========================================================================== */

(function () {
  'use strict';

  // Respect reduced motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  let mouse = { x: -9999, y: -9999 };
  let animationId;

  // Configuration
  const CONFIG = {
    particleCount: 180,
    particleMinRadius: 1,
    particleMaxRadius: 3,
    connectionDistance: 180,
    mouseRadius: 220,
    mouseForce: 0.025,
    speed: 0.35,
    particleColor: 'rgba(255, 255, 255,',
    lineColor: 'rgba(255, 255, 255,',
    maxLineOpacity: 0.15,
    particleOpacity: 0.6,
  };

  // Particle class
  class Particle {
    constructor() {
      this.homeX = Math.random() * width;
      this.homeY = Math.random() * height;
      this.x = this.homeX;
      this.y = this.homeY;
      this.radius = CONFIG.particleMinRadius + Math.random() * (CONFIG.particleMaxRadius - CONFIG.particleMinRadius);
      this.vx = 0;
      this.vy = 0;
      this.baseOpacity = 0.2 + Math.random() * 0.4;
      this.opacity = this.baseOpacity;
      this.pulseSpeed = 0.005 + Math.random() * 0.01;
      this.pulseOffset = Math.random() * Math.PI * 2;
    }

    update(time) {
      // Mouse repulsion
      if (!prefersReducedMotion) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONFIG.mouseRadius) {
          const force = (CONFIG.mouseRadius - dist) / CONFIG.mouseRadius * 0.012;
          this.vx += dx * force;
          this.vy += dy * force;
        }
      }

      // Gentle drift back toward home position
      this.vx += (this.homeX - this.x) * 0.008;
      this.vy += (this.homeY - this.y) * 0.008;

      // Heavy damping — smooth glide, no bounce
      this.vx *= 0.96;
      this.vy *= 0.96;

      // Apply velocity
      this.x += this.vx;
      this.y += this.vy;

      // Pulse opacity
      this.opacity = this.baseOpacity + Math.sin(time * this.pulseSpeed + this.pulseOffset) * 0.15;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = CONFIG.particleColor + this.opacity + ')';
      ctx.fill();
    }
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
  }

  function init() {
    resize();

    // Scale particle count to screen size
    const area = width * height;
    const count = Math.min(CONFIG.particleCount, Math.floor(area / 6000));

    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONFIG.connectionDistance) {
          const opacity = (1 - dist / CONFIG.connectionDistance) * CONFIG.maxLineOpacity;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = CONFIG.lineColor + opacity + ')';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function animate(time) {
    ctx.clearRect(0, 0, width, height);

    // Update & draw particles
    for (const p of particles) {
      if (!prefersReducedMotion) {
        p.update(time);
      }
      p.draw();
    }

    // Draw connections
    drawConnections();

    animationId = requestAnimationFrame(animate);
  }

  // Event listeners — track mouse on the whole page since canvas is fixed fullscreen
  document.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  document.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  // Touch support
  document.addEventListener('touchmove', (e) => {
    mouse.x = e.touches[0].clientX;
    mouse.y = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchend', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      cancelAnimationFrame(animationId);
      init();
      animate(0);
    }, 200);
  });

  // Start
  init();

  if (prefersReducedMotion) {
    // Draw once, static
    for (const p of particles) {
      p.draw();
    }
    drawConnections();
  } else {
    animate(0);
  }
})();
