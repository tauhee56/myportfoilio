/* ═══════════════════════════════════════════════════════════════════
   PORTFOLIO — Main Script
   ═══════════════════════════════════════════════════════════════════ */

(() => {
  'use strict';

  // ── DOM Cache ──────────────────────────────────────────────────
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const navbar      = $('#navbar');
  const hamburger   = $('#hamburger');
  const navLinks    = $('#navLinks');
  const themeToggle = $('#themeToggle');
  const heroCanvas  = $('#heroCanvas');
  const contactForm = $('#contactForm');

  // ── Theme ──────────────────────────────────────────────────────
  const THEME_KEY = 'portfolio-theme';

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) { applyTheme(saved); return; }
    // Default to dark
    applyTheme('dark');
  }

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  initTheme();

  // ── Mobile Nav ─────────────────────────────────────────────────
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close mobile nav on link click
  $$('a', navLinks).forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // ── Sticky Navbar ──────────────────────────────────────────────
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 50);
    lastScroll = y;
  }, { passive: true });

  // ── Active Nav Link ────────────────────────────────────────────
  const sections = $$('section[id]');
  const navItems = $$('.nav-links a');

  function setActiveNav() {
    const scrollY = window.scrollY + 200;
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        navItems.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  }
  window.addEventListener('scroll', setActiveNav, { passive: true });

  // ── Scroll Reveal ──────────────────────────────────────────────
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  $$('.reveal').forEach(el => revealObserver.observe(el));

  // ── Skill Bars ─────────────────────────────────────────────────
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        $$('.skill-fill', entry.target).forEach(bar => {
          bar.classList.add('animate');
        });
        skillObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  const skillsGrid = $('.skills-grid');
  if (skillsGrid) skillObserver.observe(skillsGrid);

  // ── Contact Form ───────────────────────────────────────────────
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('button[type="submit"]', contactForm);
    const original = btn.textContent;
    
    // Check if the user has replaced the placeholder access key
    const accessKeyEl = $('input[name="access_key"]', contactForm);
    if (accessKeyEl && accessKeyEl.value === 'YOUR_ACCESS_KEY_HERE') {
      alert('Please set your Web3Forms access key in index.html first!');
      return;
    }

    btn.textContent = 'Sending...';
    btn.style.pointerEvents = 'none';
    btn.style.opacity = '.7';

    try {
      const formData = new FormData(contactForm);
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Accept': 'application/json'
        },
        body: formData
      });
      const result = await response.json();

      if (response.status === 200 && result.success) {
        btn.textContent = 'Message Sent ✓';
        contactForm.reset();
      } else {
        btn.textContent = 'Error! Try Again';
        console.error('Web3Forms Error:', result);
      }
    } catch (err) {
      btn.textContent = 'Error! Try Again';
      console.error('Network Error:', err);
    } finally {
      setTimeout(() => {
        btn.textContent = original;
        btn.style.pointerEvents = '';
        btn.style.opacity = '';
      }, 3000);
    }
  });

  // ── Hero Canvas — Particle Network ─────────────────────────────
  function initCanvas() {
    const ctx = heroCanvas.getContext('2d');
    let w, h, particles, mouse;
    const PARTICLE_COUNT = 70;
    const CONNECTION_DIST = 140;
    const MOUSE_RADIUS = 180;

    function resize() {
      w = heroCanvas.width = heroCanvas.offsetWidth;
      h = heroCanvas.height = heroCanvas.offsetHeight;
    }

    mouse = { x: -9999, y: -9999 };

    heroCanvas.addEventListener('mousemove', (e) => {
      const rect = heroCanvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    heroCanvas.addEventListener('mouseleave', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    class Particle {
      constructor() {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.r = Math.random() * 1.5 + 0.5;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > w) this.vx *= -1;
        if (this.y < 0 || this.y > h) this.vy *= -1;

        // Mouse repulsion
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_RADIUS) {
          const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS * 0.02;
          this.vx += dx * force;
          this.vy += dy * force;
        }

        // Dampen
        this.vx *= 0.999;
        this.vy *= 0.999;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function init() {
      resize();
      particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
    }

    function getAccentColor() {
      const theme = document.documentElement.getAttribute('data-theme');
      return theme === 'light' ? 'rgba(108, 99, 255,' : 'rgba(108, 99, 255,';
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const accent = getAccentColor();

      ctx.fillStyle = `${accent} 0.6)`;
      particles.forEach(p => { p.update(); p.draw(); });

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECTION_DIST) {
            const alpha = (1 - dist / CONNECTION_DIST) * 0.2;
            ctx.strokeStyle = `${accent} ${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(draw);
    }

    init();
    draw();
    window.addEventListener('resize', () => { resize(); });
  }

  initCanvas();

  // ── Stagger reveal children ────────────────────────────────────
  function staggerChildren(parentSel, childSel) {
    const parent = $(parentSel);
    if (!parent) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          $$(childSel, parent).forEach((child, i) => {
            child.style.transitionDelay = `${i * 100}ms`;
            child.classList.add('visible');
          });
          observer.unobserve(parent);
        }
      });
    }, { threshold: 0.1 });
    observer.observe(parent);
  }

  staggerChildren('.services-grid', '.service-card');
  staggerChildren('.process-grid', '.process-card');
  staggerChildren('.projects-grid', '.project-card');
  staggerChildren('.testimonials-grid', '.testimonial-card');

  // ── FAQ Accordion ──────────────────────────────────────────────
  const faqItems = $$('.faq-item');
  faqItems.forEach(item => {
    const btn = $('.faq-question', item);
    const answer = $('.faq-answer', item);
    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close other accordion items
      faqItems.forEach(other => {
        if (other !== item && other.classList.contains('active')) {
          other.classList.remove('active');
          const otherAns = $('.faq-answer', other);
          if (otherAns) otherAns.style.maxHeight = null;
        }
      });

      item.classList.toggle('active', !isActive);
      if (!isActive) {
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      } else {
        answer.style.maxHeight = null;
      }
    });
  });

})();
