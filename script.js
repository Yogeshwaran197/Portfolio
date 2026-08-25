/* ============================================
   YOGESHWARAN D — PORTFOLIO JS v4
   Smooth · Elegant · Micro-interactions
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {

  // ============================================
  // CUSTOM CURSOR
  // ============================================
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  let mx = 0, my = 0, dx = 0, dy = 0;

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
  });

  function animateCursor() {
    dx += (mx - dx) * 0.15;
    dy += (my - dy) * 0.15;
    ring.style.left = dx + 'px';
    ring.style.top = dy + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover effect on interactive elements
  document.querySelectorAll('a, button, .project-item, .spec-card, .contact-card, .act-card, .detail-card').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hovering'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hovering'));
  });

  // ============================================
  // PROGRESS BAR
  // ============================================
  const progress = document.getElementById('progress');
  window.addEventListener('scroll', () => {
    const pct = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    progress.style.width = pct + '%';
  });

  // ============================================
  // SCROLL REVEAL
  // ============================================
  const reveals = document.querySelectorAll('.anim-fade');
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add('visible'), i * 60);
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -30px 0px' });
  reveals.forEach(el => revealObs.observe(el));

  // ============================================
  // NAVBAR
  // ============================================
  const nav = document.getElementById('nav');
  window.addEventListener('scroll', () => nav.classList.toggle('scrolled', window.scrollY > 50));

  // Active link
  const sections = document.querySelectorAll('.section, .hero');
  const navLinks = document.querySelectorAll('.nav-links a');
  const activeObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.id;
        navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
      }
    });
  }, { threshold: 0.3 });
  sections.forEach(s => activeObs.observe(s));

  // Mobile menu
  const menuBtn = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  menuBtn.addEventListener('click', () => {
    menuBtn.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
  });
  mobileMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      menuBtn.classList.remove('active');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const t = document.querySelector(a.getAttribute('href'));
      if (t) {
        window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 60, behavior: 'smooth' });
      }
    });
  });

  // ============================================
  // COUNTER ANIMATION
  // ============================================
  const nums = document.querySelectorAll('.stat-val');
  const numObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const el = e.target;
        const target = +el.dataset.count;
        let current = 0;
        const inc = target / 30;
        const timer = setInterval(() => {
          current += inc;
          if (current >= target) { el.textContent = target; clearInterval(timer); }
          else { el.textContent = Math.floor(current); }
        }, 40);
        numObs.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  nums.forEach(n => numObs.observe(n));

  // ============================================
  // PARALLAX ORBS
  // ============================================
  const orbs = document.querySelectorAll('.gradient-orb');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    orbs.forEach((orb, i) => {
      const speed = i === 0 ? 0.15 : 0.08;
      orb.style.transform = `translateY(${scrollY * speed}px)`;
    });
  });

  // ============================================
  // PROJECT ITEM HOVER EFFECT
  // ============================================
  document.querySelectorAll('.project-item').forEach(item => {
    item.addEventListener('mouseenter', function() {
      document.querySelectorAll('.project-item').forEach(other => {
        if (other !== this) other.style.opacity = '0.4';
      });
    });
    item.addEventListener('mouseleave', function() {
      document.querySelectorAll('.project-item').forEach(other => {
        other.style.opacity = '1';
      });
    });
  });

  // ============================================
  // SMOOTH SECTION TRANSITIONS
  // ============================================
  const sectionObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        e.target.style.transform = 'translateY(0)';
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.section').forEach(s => {
    s.style.opacity = '0';
    s.style.transform = 'translateY(20px)';
    s.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
    sectionObs.observe(s);
  });

  // Hero is always visible
  document.querySelector('.hero').style.opacity = '1';
  document.querySelector('.hero').style.transform = 'translateY(0)';
});
