// script.js

// ---------- Cursor effect ----------
const cursorDot = document.querySelector('.cursor-dot');
const cursorOutline = document.querySelector('.cursor-outline');
if (cursorDot && cursorOutline) {
  window.addEventListener('mousemove', (e) => {
    const posX = e.clientX;
    const posY = e.clientY;
    cursorDot.style.transform = `translate(${posX}px, ${posY}px)`;
    cursorOutline.style.transform = `translate(${posX}px, ${posY}px)`;
  });
  document.body.addEventListener('mouseleave', () => {
    cursorDot.style.opacity = '0';
    cursorOutline.style.opacity = '0';
  });
  document.body.addEventListener('mouseenter', () => {
    cursorDot.style.opacity = '1';
    cursorOutline.style.opacity = '1';
  });
}

// ---------- Particle background (canvas) ----------
const canvas = document.getElementById('particle-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];
  const particleCount = 100;

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }

  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = Math.random() * 2 + 1;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = (Math.random() - 0.5) * 0.4;
      this.color = `rgba(124, 58, 237, ${Math.random() * 0.2 + 0.05})`;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0) this.x = width;
      if (this.x > width) this.x = 0;
      if (this.y < 0) this.y = height;
      if (this.y > height) this.y = 0;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animateParticles);
  }

  window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
  });
  resizeCanvas();
  initParticles();
  animateParticles();
}

// ---------- Typewriter effect ----------
const typewriterEl = document.getElementById('typewriter');
if (typewriterEl) {
  const phrases = [
    "Web developer | creative coder",
    "Full‑stack explorer",
    "Musiv: music meets visuals",
    "BrainHub: study hub",
    "Open source enthusiast",
    "Let's build the future 🚀"
  ];
  let i = 0;
  let j = 0;
  let currentPhrase = [];
  let isDeleting = false;
  let isEnd = false;

  function loop() {
    isEnd = false;
    if (i < phrases.length) {
      if (!isDeleting && j <= phrases[i].length) {
        currentPhrase.push(phrases[i][j]);
        j++;
        typewriterEl.innerHTML = currentPhrase.join('');
      }
      if (isDeleting && j >= 0) {
        currentPhrase.pop();
        j--;
        typewriterEl.innerHTML = currentPhrase.join('');
      }
      if (j === phrases[i].length) {
        isEnd = true;
        isDeleting = true;
      }
      if (isDeleting && j === 0) {
        currentPhrase = [];
        isDeleting = false;
        i++;
        if (i === phrases.length) i = 0;
      }
    }
    const speed = isEnd ? 1500 : (isDeleting ? 40 : 80);
    setTimeout(loop, speed);
  }
  loop();
}

// ---------- Counter animation ----------
const counters = document.querySelectorAll('.counter');
counters.forEach(counter => {
  const updateCount = () => {
    const target = +counter.getAttribute('data-count');
    let current = +counter.innerText;
    const increment = target / 50;
    if (current < target) {
      current = Math.ceil(current + increment);
      counter.innerText = current;
      setTimeout(updateCount, 20);
    } else {
      counter.innerText = target;
    }
  };
  updateCount();
});

// ---------- GitHub contribution heatmap ----------
function generateHeatmap() {
  const grid = document.getElementById('heatmap');
  if (!grid) return;
  grid.innerHTML = '';
  const totalDays = 365;
  const totalContributions = 181;
  for (let i = 0; i < totalDays; i++) {
    let level = 0;
    const rand = Math.random();
    if (rand < 0.3) level = 1;
    else if (rand < 0.5) level = 2;
    else if (rand < 0.7) level = 3;
    else if (rand < 0.85) level = 4;
    const cell = document.createElement('div');
    cell.classList.add('contribution-cell');
    cell.setAttribute('data-level', level);
    grid.appendChild(cell);
  }
  document.getElementById('streakDays').innerText = Math.floor(Math.random() * 5) + 5;
  document.getElementById('totalCommits').innerText = totalContributions;
}
generateHeatmap();

// ---------- Vanilla Tilt initialization ----------
VanillaTilt.init(document.querySelectorAll("[data-tilt]"), {
  max: 15,
  speed: 400,
  glare: true,
  "max-glare": 0.3,
});

// ---------- GSAP Scroll Animations (enhanced) ----------
gsap.registerPlugin(ScrollTrigger);

// Hero entrance
gsap.from(".hero-content", {
  duration: 1.2,
  y: 60,
  opacity: 0,
  ease: "power3.out",
  delay: 0.2
});

// Staggered project cards
gsap.from(".project-card", {
  scrollTrigger: {
    trigger: "#projects",
    start: "top 80%",
    toggleActions: "play none none reverse"
  },
  duration: 0.8,
  y: 50,
  opacity: 0,
  stagger: 0.15,
  ease: "back.out(0.6)"
});

// About section with left/right split
gsap.from(".about-grid > *", {
  scrollTrigger: {
    trigger: "#about",
    start: "top 75%",
  },
  duration: 0.9,
  x: -30,
  opacity: 0,
  stagger: 0.2,
  ease: "power2.out"
});

// GitHub stats
gsap.from(".stats-container > *", {
  scrollTrigger: {
    trigger: "#github-stats",
    start: "top 80%",
  },
  duration: 0.8,
  scale: 0.95,
  opacity: 0,
  stagger: 0.2,
  ease: "back.out(0.5)"
});

// Section fade-ins
gsap.utils.toArray("section").forEach(section => {
  gsap.from(section, {
    scrollTrigger: {
      trigger: section,
      start: "top 85%",
      toggleActions: "play none none reverse"
    },
    opacity: 0,
    y: 30,
    duration: 1,
    ease: "power2.out"
  });
});

// ---------- Mobile menu toggle ----------
const menuBtn = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', () => navLinks.classList.toggle('show'));
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => navLinks.classList.remove('show'));
  });
}

// ---------- Smooth scroll for anchor links ----------
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href');
    if (targetId === "#" || targetId === "") return;
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ---------- Active nav highlight on scroll ----------
const sections = document.querySelectorAll('section');
const navItems = document.querySelectorAll('.nav-link');
function updateActive() {
  let current = "";
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 150;
    const sectionBottom = sectionTop + section.offsetHeight;
    if (window.scrollY >= sectionTop && window.scrollY < sectionBottom) {
      current = section.getAttribute('id');
    }
  });
  navItems.forEach(item => {
    item.classList.remove('active');
    const href = item.getAttribute('href').substring(1);
    if (href === current) item.classList.add('active');
  });
}
window.addEventListener('scroll', updateActive);
window.addEventListener('load', updateActive);

// ---------- Real contact form handling (Formspree) ----------
const contactForm = document.getElementById('realContactForm');
const formStatus = document.getElementById('formStatus');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formStatus.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Sending...';
    formStatus.style.color = 'var(--text-secondary)';

    const formData = new FormData(contactForm);
    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' }
      });
      if (response.ok) {
        formStatus.innerHTML = '<i class="fas fa-check-circle"></i> Message sent! I’ll get back soon.';
        formStatus.style.color = '#10b981';
        contactForm.reset();
        setTimeout(() => { formStatus.innerHTML = ''; }, 5000);
      } else {
        throw new Error('Formspree error');
      }
    } catch (error) {
      formStatus.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Oops! Something went wrong. Try again or email me directly.';
      formStatus.style.color = '#f87171';
      setTimeout(() => { formStatus.innerHTML = ''; }, 5000);
    }
  });
}

// ---------- Additional dynamic activity feed ----------
const activityList = document.getElementById('activity-list');
if (activityList) {
  const activities = [
    '<i class="fab fa-github"></i> Pushed commit to <strong>Musiv</strong> — improved wave reactivity',
    '<i class="fas fa-code-merge"></i> Opened PR on <strong>BrainHub</strong> — added resource filters',
    '<i class="fas fa-star"></i> Starred <strong>vercel/next.js</strong>',
    '<i class="fas fa-chart-line"></i> Started <strong>CodeFlow</strong> prototype',
    '<i class="fas fa-music"></i> Updated Musiv with new audio visualizer'
  ];
  const extra = activities[Math.floor(Math.random() * activities.length)];
  const li = document.createElement('li');
  li.innerHTML = extra;
  activityList.appendChild(li);
}