/* ==========================================================================
   JS — Página de inicio — AV Blossoms
   Pantalla de entrada, pétalos del hero, revelado al scroll y header.
   ========================================================================== */

// 1) Pantalla de entrada
(function intro(){
  const overlay = document.getElementById('preloader');
  if (!overlay) return;

  const TITLE_SETTLE_MS = 2300; // deja que el nombre termine de armarse antes de seguir solo
  const CARDS_CROSSING_MS = 3800; // tiempo que dura el flurry de tarjetas (ver animaciones.css)

  function enterSite(){
    if (overlay.classList.contains('cards-in') || overlay.classList.contains('leaving')) return;

    // 1) Las tarjetas cruzan la pantalla en 3D, cada una por su lado
    overlay.classList.add('cards-in');

    // 2) Cuando ya casi terminan de pasar, el telón se abre
    setTimeout(() => {
      overlay.classList.add('leaving');
      document.body.classList.add('site-entered');
      setTimeout(() => overlay.classList.add('hide'), 1150);
    }, CARDS_CROSSING_MS);
  }

  // La secuencia completa corre sola, sin esperar ningún gesto.
  setTimeout(enterSite, TITLE_SETTLE_MS);

  // Scroll, clic o tecla saltan directo a la salida
  overlay.addEventListener('wheel', enterSite, { passive: true });
  overlay.addEventListener('touchmove', enterSite, { passive: true });
  overlay.addEventListener('click', enterSite);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') enterSite();
  });
})();

// 2) Pétalos flotantes del hero
const field = document.getElementById('petalField');
const petalCount = 18;
for (let i = 0; i < petalCount; i++) {
  const p = document.createElement('div');
  p.className = 'petal';
  const height = 12 + Math.random() * 14;
  const width = height * 0.6;
  const rotation = Math.floor(Math.random() * 360);
  const sway = Math.round((Math.random() - 0.5) * 60);
  const duration = 11 + Math.random() * 10;
  p.style.width = width + 'px';
  p.style.height = height + 'px';
  p.style.left = Math.random() * 100 + '%';
  p.style.setProperty('--r', rotation + 'deg');
  p.style.setProperty('--sway', sway + 'px');
  p.style.animationDuration = duration + 's';
  // Retraso negativo: arrancan ya en movimiento, no "pegados" al cargar
  p.style.animationDelay = '-' + (Math.random() * duration) + 's';
  field.appendChild(p);
}

// 3) Revelado al hacer scroll
const revealEls = document.querySelectorAll('.reveal, .reveal-scale, .concept');
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('in-view');
  });
}, { threshold: 0.18 });
revealEls.forEach((el) => io.observe(el));

// 4) Header al hacer scroll + botón "volver arriba"
const header = document.getElementById('siteHeader');
const scrollTopBtn = document.getElementById('scrollTop');
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 40);
  scrollTopBtn.classList.toggle('show', y > 600);
});
scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
