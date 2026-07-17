/* ==========================================================================
   JS — Interactivo — AV Blossoms
   Todo lo que responde al mouse/toque, no solo al scroll.
   No modifica el cursor del sistema ni intercepta clics.
   ========================================================================== */

/* ---------------------------------------------------------------------
   1) Botones magnéticos
   --------------------------------------------------------------------- */
(function magneticButtons(){
  const magnets = document.querySelectorAll('.magnetic');
  if (!magnets.length) return;
  const radius = 85;
  const strengthFactor = 0.35;

  window.addEventListener('mousemove', (e) => {
    magnets.forEach((el) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < radius) {
        const strength = 1 - dist / radius;
        el.style.transform = `translate(${dx * strengthFactor * strength}px, ${dy * strengthFactor * strength}px)`;
      } else {
        el.style.transform = '';
      }
    });
  });
})();

/* ---------------------------------------------------------------------
   2) Tarjetas con inclinación 3D + brillo
   --------------------------------------------------------------------- */
(function tiltCards(){
  const cards = document.querySelectorAll('.tilt');
  cards.forEach((card) => {
    const shineHost = card.classList.contains('cat-card') ? card : card.querySelector('.prod-img');
    if (shineHost && !shineHost.querySelector('.card-shine')) {
      const shine = document.createElement('div');
      shine.className = 'card-shine';
      shineHost.appendChild(shine);
    }

    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rotateY = (px - 0.5) * 12;
      const rotateX = (0.5 - py) * 12;
      card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
      if (shineHost) {
        shineHost.style.setProperty('--mx', (px * 100) + '%');
        shineHost.style.setProperty('--my', (py * 100) + '%');
      }
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });
})();

/* ---------------------------------------------------------------------
   3) Rastro de pétalos del cursor (decorativo — no toca el cursor real)
   --------------------------------------------------------------------- */
(function petalTrail(){
  let lastSpawn = 0;
  const minGap = 90; // ms entre pétalos, para que sea sutil y no sature

  window.addEventListener('mousemove', (e) => {
    const now = performance.now();
    if (now - lastSpawn < minGap) return;
    lastSpawn = now;

    const p = document.createElement('div');
    p.className = 'trail-petal';
    const drift = (Math.random() - 0.5) * 30;
    p.style.left = e.clientX + 'px';
    p.style.top = e.clientY + 'px';
    p.style.setProperty('--tx', drift + 'px');
    p.style.setProperty('--ty', '0px');
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 1000);
  });
})();

/* ---------------------------------------------------------------------
   4) Carrusel de testimonios (arrastrable + flechas + puntos)
   --------------------------------------------------------------------- */
(function testimonialCarousel(){
  const track = document.getElementById('testTrack');
  const dotsHost = document.getElementById('testDots');
  if (!track) return;

  const cards = Array.from(track.children);

  // Puntos de navegación
  cards.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'test-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => scrollToCard(i));
    dotsHost.appendChild(dot);
  });
  const dots = Array.from(dotsHost.children);

  function scrollToCard(i){
    const card = cards[i];
    track.scrollTo({ left: card.offsetLeft - (track.clientWidth - card.clientWidth) / 2, behavior: 'smooth' });
  }

  function activeIndex(){
    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0, minDist = Infinity;
    cards.forEach((c, i) => {
      const cCenter = c.offsetLeft + c.clientWidth / 2;
      const dist = Math.abs(cCenter - center);
      if (dist < minDist) { minDist = dist; closest = i; }
    });
    return closest;
  }

  track.addEventListener('scroll', () => {
    const idx = activeIndex();
    dots.forEach((d, i) => d.classList.toggle('active', i === idx));
  });

  // Flechas
  document.querySelectorAll('.test-arrow').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dir = parseInt(btn.dataset.dir, 10);
      const next = Math.min(cards.length - 1, Math.max(0, activeIndex() + dir));
      scrollToCard(next);
    });
  });

  // Arrastrar con el mouse (click-and-drag)
  let isDown = false, startX = 0, startScroll = 0;
  track.addEventListener('mousedown', (e) => {
    isDown = true;
    track.classList.add('dragging');
    startX = e.clientX;
    startScroll = track.scrollLeft;
  });
  window.addEventListener('mouseup', () => {
    if (!isDown) return;
    isDown = false;
    track.classList.remove('dragging');
  });
  window.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    track.scrollLeft = startScroll - (e.clientX - startX);
  });
})();

/* ---------------------------------------------------------------------
   5) Filtros de productos (pills clicables)
   --------------------------------------------------------------------- */
(function productFilter(){
  const pillsHost = document.getElementById('filterPills');
  const bento = document.getElementById('prodBento');
  if (!pillsHost || !bento) return;

  const pills = Array.from(pillsHost.querySelectorAll('.pill'));
  const cards = Array.from(bento.querySelectorAll('.prod-card'));

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      pills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');

      const filter = pill.dataset.filter;
      cards.forEach((card) => {
        const match = filter === 'todos' || card.dataset.category === filter;
        card.classList.toggle('filtered-out', !match);
      });
    });
  });
})();

/* ---------------------------------------------------------------------
   6) Acordeón de confianza (clic para expandir/cerrar)
   --------------------------------------------------------------------- */
(function trustAccordion(){
  const accordion = document.getElementById('trustAccordion');
  if (!accordion) return;

  const items = Array.from(accordion.querySelectorAll('.accordion-item'));

  items.forEach((item) => {
    const head = item.querySelector('.accordion-head');
    head.addEventListener('click', () => {
      const willOpen = !item.classList.contains('open');
      items.forEach((i) => i.classList.remove('open'));
      if (willOpen) item.classList.add('open');
    });
  });
})();
