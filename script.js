/* ============================================
   CYBERPUNK PORTFOLIO — JS v3
   Matrix rain · Typing · Counters · Tilt
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {

  // ============================================
  // MATRIX RAIN
  // ============================================
  const canvas = document.getElementById('matrix');
  const ctx = canvas.getContext('2d');
  function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  resize();
  window.addEventListener('resize', resize);

  const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF<>{}[];:=+-*&^%$#@!';
  const fontSize = 14;
  let columns = Math.floor(canvas.width / fontSize);
  let drops = Array(columns).fill(1);

  function drawMatrix() {
    ctx.fillStyle = 'rgba(5, 5, 10, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#00f0ff';
    ctx.font = `${fontSize}px JetBrains Mono, monospace`;

    for (let i = 0; i < drops.length; i++) {
      const text = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(text, i * fontSize, drops[i] * fontSize);
      if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
        drops[i] = 0;
      }
      drops[i]++;
    }
  }
  setInterval(drawMatrix, 50);

  window.addEventListener('resize', () => {
    columns = Math.floor(canvas.width / fontSize);
    drops = Array(columns).fill(1);
  });

  // ============================================
  // SCROLL PROGRESS
  // ============================================
  const scrollBar = document.getElementById('scroll-progress');
  window.addEventListener('scroll', () => {
    const pct = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    scrollBar.style.width = pct + '%';
  });

  // ============================================
  // SCROLL REVEAL
  // ============================================
  const reveals = document.querySelectorAll('.reveal');
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); } });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
  reveals.forEach(el => revealObs.observe(el));

  // Stagger
  document.querySelectorAll('.skill-grid, .project-grid, .cert-row, .act-grid, .contact-grid').forEach(grid => {
    grid.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = `${i * 0.08}s`; });
  });

  // ============================================
  // NAVBAR
  // ============================================
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => navbar.classList.toggle('scrolled', window.scrollY > 50));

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

  // Mobile toggle
  const toggle = document.getElementById('nav-toggle');
  const navUl = document.getElementById('nav-links');
  toggle.addEventListener('click', () => { toggle.classList.toggle('active'); navUl.classList.toggle('active'); });
  navUl.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { toggle.classList.remove('active'); navUl.classList.remove('active'); }));

  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const t = document.querySelector(a.getAttribute('href'));
      if (t) { window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 60, behavior: 'smooth' }); }
    });
  });

  // ============================================
  // TYPING EFFECT
  // ============================================
  const typed = document.getElementById('typed');
  const titles = [
    'RAG & LangChain Specialist',
    'Multi-Agent Systems with LangGraph',
    'Building Production-Grade AI Pipelines',
    'Fine-Tuning LLMs with QLoRA',
    'Semantic Search & Vector Databases',
  ];
  let tIdx = 0, cIdx = 0, deleting = false, speed = 50;

  function typeLoop() {
    const cur = titles[tIdx];
    if (deleting) {
      typed.textContent = cur.substring(0, cIdx - 1);
      cIdx--;
      speed = 25;
    } else {
      typed.textContent = cur.substring(0, cIdx + 1);
      cIdx++;
      speed = 55;
    }
    if (!deleting && cIdx === cur.length) { speed = 2000; deleting = true; }
    else if (deleting && cIdx === 0) { deleting = false; tIdx = (tIdx + 1) % titles.length; speed = 350; }
    setTimeout(typeLoop, speed);
  }
  setTimeout(typeLoop, 600);

  // ============================================
  // COUNTER ANIMATION
  // ============================================
  const nums = document.querySelectorAll('.stat-num');
  const numObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const el = e.target;
        const target = +el.dataset.target;
        let current = 0;
        const inc = target / 25;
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
  // PROJECT CARD TILT
  // ============================================
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(600px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(600px) rotateY(0) rotateX(0) translateY(0)';
    });
  });
});
