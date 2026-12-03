const body = document.body;
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.querySelector('.theme-icon');
const themeLabel = document.querySelector('.theme-label');
const starCanvas = document.getElementById('star-canvas');
const ctx = starCanvas.getContext('2d');

function setTheme(dark) {
  body.classList.toggle('dark', dark);
  themeIcon.textContent = dark ? '☀' : '☾';
  themeLabel.textContent = dark ? 'Light mode' : 'Dark mode';
  themeToggle.setAttribute('aria-label', dark ? 'Aktifkan tema terang' : 'Aktifkan tema gelap');
  document.querySelector('meta[name="theme-color"]').content = dark ? '#111426' : '#faf6f1';
  drawStars();
}
themeToggle.addEventListener('click', () => setTheme(!body.classList.contains('dark')));

// Foto profil: bila foto belum diletakkan, tampilkan inisial sebagai cadangan.
const profilePhoto = document.getElementById('profile-photo');
const photoFallback = document.getElementById('photo-fallback');
profilePhoto.addEventListener('error', () => {
  profilePhoto.style.display = 'none';
  photoFallback.style.display = 'grid';
});
profilePhoto.addEventListener('load', () => {
  photoFallback.style.display = 'none';
});

// Filter karya — mengubah daftar proyek berdasarkan kategori.
const filterButtons = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
const projectCount = document.getElementById('project-count');
filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    const filter = button.dataset.filter;
    let visible = 0;
    projectCards.forEach(card => {
      const show = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('hidden', !show);
      if (show) visible++;
    });
    projectCount.textContent = `Menampilkan ${visible} karya`;
  });
});

// Navigasi mobile.
const menuToggle = document.getElementById('menu-toggle');
const nav = document.querySelector('.main-nav');
menuToggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.textContent = open ? '✕' : '☰';
});
document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.textContent = '☰';
}));

// Animasi daun gugur pada tema terang.
const leafLayer = document.querySelector('.leaf-layer');
const leafSymbols = ['✦', '❧', '✿', '🍃'];
function makeLeaf() {
  if (body.classList.contains('dark') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const leaf = document.createElement('span');
  leaf.className = 'leaf';
  leaf.textContent = leafSymbols[Math.floor(Math.random() * leafSymbols.length)];
  leaf.style.left = Math.random() * 100 + 'vw';
  leaf.style.setProperty('--drift', (Math.random() * 180 - 90) + 'px');
  leaf.style.animationDuration = (9 + Math.random() * 8) + 's';
  leaf.style.fontSize = (12 + Math.random() * 13) + 'px';
  leafLayer.appendChild(leaf);
  setTimeout(() => leaf.remove(), 18000);
}
setInterval(makeLeaf, 1200);

// Langit malam dan rasi bintang Aries.
let stars = [];
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  starCanvas.width = window.innerWidth * dpr;
  starCanvas.height = window.innerHeight * dpr;
  starCanvas.style.width = window.innerWidth + 'px';
  starCanvas.style.height = window.innerHeight + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  stars = Array.from({length: 100}, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 1.5 + .35,
    phase: Math.random() * Math.PI * 2
  }));
  drawStars();
}
function drawStars() {
  if (!ctx) return;
  const w = window.innerWidth, h = window.innerHeight;
  ctx.clearRect(0, 0, w, h);
  if (!body.classList.contains('dark')) return;
  stars.forEach((s, i) => {
    const alpha = .35 + (Math.sin(Date.now() / 700 + s.phase) + 1) * .3;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,240,210,${alpha})`; ctx.fill();
  });
  // Aries: Hamal, Sheratan, Mesarthim, Botein — pola ilustratif.
  const aries = [
    {x:w*.76,y:h*.27},{x:w*.69,y:h*.31},{x:w*.65,y:h*.37},{x:w*.78,y:h*.42}
  ];
  ctx.strokeStyle = 'rgba(218,190,238,.58)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(aries[0].x,aries[0].y); ctx.lineTo(aries[1].x,aries[1].y);
  ctx.lineTo(aries[2].x,aries[2].y); ctx.lineTo(aries[3].x,aries[3].y); ctx.stroke();
  aries.forEach((p,i) => {
    ctx.beginPath(); ctx.arc(p.x,p.y,i===0?3.2:2.2,0,Math.PI*2);
    ctx.fillStyle = '#fff0bd'; ctx.shadowBlur = 12; ctx.shadowColor = '#d8b7ff'; ctx.fill(); ctx.shadowBlur = 0;
  });
  ctx.font = '10px DM Sans'; ctx.fillStyle = 'rgba(225,207,244,.8)';
  ctx.fillText('ARIES ♈', aries[2].x - 10, aries[2].y + 22);
}
function animateSky() {
  if (body.classList.contains('dark')) drawStars();
  requestAnimationFrame(animateSky);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
animateSky();

// Animasi elemen saat masuk viewport.
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, {threshold: .12});
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

// Highlight menu sesuai bagian yang sedang dilihat.
const sections = document.querySelectorAll('main section[id]');
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id);
      });
    }
  });
}, {rootMargin: '-35% 0px -55% 0px'});
sections.forEach(section => navObserver.observe(section));

document.getElementById('year').textContent = new Date().getFullYear();
