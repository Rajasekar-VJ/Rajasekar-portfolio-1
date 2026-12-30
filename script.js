// Phone number shown in the Contact section. Set to '' to hide it.
const PHONE = '+91 63824 18410';

const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, still ? 0 : ms));

if (PHONE) {
  $('#phone').textContent = PHONE;
  $('#phone').href = 'tel:' + PHONE.replace(/[^+\d]/g, '');
  $('#phonecard').hidden = false;
}

// Reveal sections on scroll
if ('IntersectionObserver' in window && !still) {
  document.documentElement.classList.add('js');
  const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('show')), { threshold: 0.05 });
  document.querySelectorAll('.reveal').forEach(el => seen.observe(el));
}

addEventListener('scroll', () => {
  const d = document.documentElement;
  $('#progress').style.width = (d.scrollTop / (d.scrollHeight - d.clientHeight || 1)) * 100 + '%';
}, { passive: true });

// Pipeline replay
$('#build').addEventListener('click', async () => {
  const btn = $('#build'), out = $('#console'), stages = [...document.querySelectorAll('.stages li')];
  btn.disabled = true;
  stages.forEach(s => s.className = '');
  out.textContent = 'Simulated build started';
  for (const s of stages) {
    s.className = 'run';
    out.textContent += '\n[' + s.textContent + '] ' + s.dataset.log;
    await wait(800);
    s.className = 'done';
  }
  out.textContent += '\nFinished: SUCCESS (simulation)';
  btn.disabled = false;
  btn.textContent = '↻ Build again';
});

// Download: a normal link on your own website; uses the viewer's save feature inside a Claude preview
if (window.claude && window.claude.use) {
  $('#download').addEventListener('click', async e => {
    e.preventDefault();
    const note = $('#dlnote');
    try {
      const downloads = await window.claude.use('downloads');
      if (!downloads) throw new Error('unavailable');
      const data = await (await fetch('Rajasekar_Resume.pdf')).blob();
      await downloads.save({ filename: 'Rajasekar_Resume.pdf', data });
      note.textContent = '';
    } catch (err) {
      note.textContent = 'The download did not complete here. It works on the deployed website.';
    }
  });
}

// Typing headline
(async () => {
  if (still) return;
  const roles = ['Junior DevOps Engineer', 'AWS Cloud Builder', 'CI/CD Automator', 'Problem Solver'], el = $('#typed');
  for (let i = 0; ; i = (i + 1) % roles.length) {
    for (let n = 0; n <= roles[i].length; n++) { el.textContent = roles[i].slice(0, n); await wait(60); }
    await wait(1500);
    for (let n = roles[i].length; n >= 0; n--) { el.textContent = roles[i].slice(0, n); await wait(28); }
  }
})();

// Count-up numbers
if (!still) document.querySelectorAll('[data-count]').forEach(el => {
  const end = +el.dataset.count;
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return;
    o.disconnect();
    const t0 = performance.now();
    const step = t => { el.textContent = Math.round(end * Math.min(1, (t - t0) / 1200)); if (t - t0 < 1200) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }).observe(el);
});

// Mouse glow and 3D card tilt
const mouse = { x: -999, y: -999 };
addEventListener('pointermove', e => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  $('#glow').style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
}, { passive: true });
if (!still && matchMedia('(hover: hover)').matches) document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${px * 5}deg) rotateX(${-py * 5}deg) translateY(-4px)`;
  });
  card.addEventListener('pointerleave', () => card.style.transform = '');
});

// Particle network that reacts to the pointer
(() => {
  const c = $('#bg'), x = c.getContext('2d');
  let dots = [];
  const size = () => {
    c.width = innerWidth; c.height = innerHeight;
    dots = Array.from({ length: Math.min(100, innerWidth / 13) }, (_, i) => ({ x: Math.random() * c.width, y: Math.random() * c.height, dx: Math.random() - 0.5, dy: Math.random() - 0.5, c: ['#00f0ff', '#ff2bd6', '#8a5cff'][i % 3] }));
  };
  const line = (a, b, max, color) => {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > max) return;
    x.globalAlpha = 1 - d / max; x.strokeStyle = color;
    x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); x.globalAlpha = 1;
  };
  const draw = () => {
    x.clearRect(0, 0, c.width, c.height);
    dots.forEach((p, i) => {
      if (!still) { p.x = (p.x + p.dx * 0.6 + c.width) % c.width; p.y = (p.y + p.dy * 0.6 + c.height) % c.height; }
      x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 1.8, 0, Math.PI * 2); x.fill();
      for (let k = i + 1; k < dots.length; k++) line(p, dots[k], 120, p.c);
      line(p, mouse, 200, '#00f0ff');
    });
    if (!still) requestAnimationFrame(draw);
  };
  addEventListener('resize', () => { size(); if (still) draw(); });
  size(); draw();
})();
