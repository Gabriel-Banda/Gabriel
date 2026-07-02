// ==========================================================================
// main.js — shared interactions across all pages
// ==========================================================================

/* ---------- mobile nav ---------- */
const menuBtn = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('show');
    menuBtn.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('show');
      menuBtn.classList.remove('open');
    });
  });
}

/* ---------- active nav link ---------- */
(function markActive() {
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('href') === path) link.classList.add('active');
  });
})();

/* ---------- live clock (Africa/Lusaka, CAT) ---------- */
function tickClocks() {
  const els = document.querySelectorAll('[data-clock]');
  if (!els.length) return;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false, timeZone: 'Africa/Lusaka'
  });
  const value = fmt.format(new Date());
  els.forEach(el => { el.textContent = value; });
}
tickClocks();
setInterval(tickClocks, 1000);

/* ---------- "now playing" ticker ---------- */
const ticker = document.getElementById('ticker');
if (ticker) {
  const lines = [
    'now building // Musiv — an audio-visual wave player',
    'currently mastering // TypeScript & Next.js',
    'based in // Zambia · working globally',
    'status // open to collaboration'
  ];
  let li = 0, ci = 0, deleting = false;
  function loopTicker() {
    const line = lines[li];
    ci += deleting ? -1 : 1;
    ticker.textContent = line.slice(0, ci);
    let speed = deleting ? 25 : 45;
    if (!deleting && ci === line.length) { speed = 1600; deleting = true; }
    else if (deleting && ci === 0) { deleting = false; li = (li + 1) % lines.length; speed = 400; }
    setTimeout(loopTicker, speed);
  }
  loopTicker();
}

/* ---------- scroll reveal ---------- */
const revealTargets = document.querySelectorAll('.reveal, .reveal-stagger, .eq-row');
if (revealTargets.length) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealTargets.forEach(el => io.observe(el));
}

/* ---------- waveform canvas (signature element) ----------
   Draws a looping, layered oscilloscope-style trace.
   mode="hero"  -> big ambient signal, reacts to mouse
   mode="mini"  -> thin static-ish divider line
*/
function initWaveform(canvas) {
  const ctx = canvas.getContext('2d');
  const mode = canvas.dataset.mode || 'mini';
  let w, h, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let mouseY = 0.5, targetMouseY = 0.5;
  let t = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = rect.width; h = rect.height;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  if (mode === 'hero') {
    window.addEventListener('mousemove', (e) => {
      targetMouseY = e.clientY / window.innerHeight;
    });
  }

  const colors = mode === 'hero'
    ? ['rgba(77,255,184,0.55)', 'rgba(77,255,184,0.28)', 'rgba(255,180,84,0.18)']
    : ['rgba(77,255,184,0.6)'];

  function drawTrace(color, amp, speed, freq, phase, lineWidth) {
    ctx.beginPath();
    const mid = h / 2;
    for (let x = 0; x <= w; x += 4) {
      const n = x / w;
      const envelope = Math.sin(n * Math.PI); // taper edges
      const y = mid + Math.sin(n * freq * Math.PI * 2 + t * speed + phase) * amp * envelope
                     + (mode === 'hero' ? (mouseY - 0.5) * h * 0.25 * envelope : 0);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    mouseY += (targetMouseY - mouseY) * 0.04;
    const baseAmp = mode === 'hero' ? h * 0.16 : h * 0.32;
    drawTrace(colors[0], baseAmp, 0.9, 2.1, 0, mode === 'hero' ? 1.6 : 1.4);
    if (colors[1]) drawTrace(colors[1], baseAmp * 0.6, 1.4, 3.4, 1.4, 1);
    if (colors[2]) drawTrace(colors[2], baseAmp * 0.4, 0.6, 1.1, 3, 1);
    t += 0.016;
    requestAnimationFrame(frame);
  }
  frame();
}
document.querySelectorAll('.waveform-canvas').forEach(initWaveform);

/* ---------- EQ bars: randomized-but-fixed heights per tier ---------- */
document.querySelectorAll('.eq-bars').forEach(bar => {
  const level = parseInt(bar.dataset.level || '3', 10); // how many of 8 bars are "on"
  const total = 8;
  for (let i = 0; i < total; i++) {
    const span = document.createElement('span');
    const h = 6 + Math.round(Math.sin(i * 1.3) * 4 + 10 + (i % 3) * 2);
    span.style.height = h + 'px';
    span.style.transitionDelay = (i * 0.03) + 's';
    if (i < level) span.classList.add('on');
    bar.appendChild(span);
  }
});

/* ---------- contact form (Formspree) ---------- */
const contactForm = document.getElementById('realContactForm');
const formStatus = document.getElementById('formStatus');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    formStatus.innerHTML = '● sending…';
    formStatus.style.color = 'var(--text-dim)';
    const formData = new FormData(contactForm);
    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' }
      });
      if (response.ok) {
        formStatus.innerHTML = '● message sent — I\u2019ll reply soon';
        formStatus.style.color = 'var(--signal)';
        contactForm.reset();
      } else {
        throw new Error('formspree error');
      }
    } catch (err) {
      formStatus.innerHTML = '● something went wrong — email me directly instead';
      formStatus.style.color = 'var(--amber)';
    }
    setTimeout(() => { formStatus.innerHTML = ''; }, 6000);
  });
}
