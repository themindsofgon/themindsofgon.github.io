// El cerebro que sigue al ratón es un cursor nativo (ver style.css).
// Aquí solo se dibujan los adornos: la estela y el halo rosa.
if (!window.matchMedia('(hover: none) and (pointer: coarse)').matches) {

const halo = document.getElementById('cursor');
const MAX_CLOUDS = 22;
const TRAIL_MS = 700;
const clickables = 'a, button, input, select, textarea, label, [role="button"], [onclick]';

const clouds = [];
let trail = [];
let x = 0, y = 0;
let velX = 0, velY = 0;
let smoothAngle = 0;
let isHovering = false;
let glowAmount = 0;
let running = false;

for (let i = 0; i < MAX_CLOUDS; i++) {
  const d = document.createElement('div');
  d.className = 'cloud';
  document.body.appendChild(d);
  clouds.push(d);
}

// La animación se para sola cuando no hay nada que dibujar
function start() {
  if (running) return;
  running = true;
  requestAnimationFrame(animate);
}

document.addEventListener('mouseover', e => {
  const el = e.target.closest(clickables);
  isHovering = !!el && el.id !== 'preview-modal';   // el fondo del modal no cuenta
  start();
});

document.documentElement.addEventListener('mouseleave', () => {
  isHovering = false;
  start();
});

document.addEventListener('mousemove', e => {
  velX = e.clientX - x;
  velY = e.clientY - y;
  x = e.clientX;
  y = e.clientY;

  trail.push({ x, y, t: performance.now() });
  if (trail.length > MAX_CLOUDS * 3) trail.shift();
  start();
}, { passive: true });

function lerpAngle(a, b, t) {
  let diff = b - a;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return a + diff * t;
}

function animate(now) {
  const targetAngle = Math.hypot(velX, velY) > 1
    ? Math.atan2(velY, velX) * (180 / Math.PI)
    : smoothAngle;
  smoothAngle = lerpAngle(smoothAngle, targetAngle, 0.12);
  velX *= 0.75;
  velY *= 0.75;

  // Solo transform y opacity: los mueve la gráfica, sin recalcular la página
  glowAmount += ((isHovering ? 1 : 0) - glowAmount) * 0.1;
  if (!isHovering && glowAmount < 0.01) glowAmount = 0;
  halo.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  halo.style.opacity = glowAmount * (0.75 + Math.sin(now * 0.006) * 0.25);

  trail = trail.filter(p => now - p.t < TRAIL_MS);

  clouds.forEach((cloud, i) => {
    const p = trail[trail.length - 1 - i * 2];
    if (!p) {
      cloud.style.opacity = 0;
      return;
    }
    const age = Math.max(0, (now - p.t) / TRAIL_MS);
    const scale = Math.max(0.1, (1 - age) * 0.65);
    cloud.style.opacity = Math.max(0, 0.8 - age * 1.1);
    cloud.style.transform =
      `translate3d(${p.x}px, ${p.y}px, 0) rotate(${smoothAngle * 0.25}deg) scale(${scale})`;
  });

  if (trail.length || glowAmount > 0) {
    requestAnimationFrame(animate);
  } else {
    running = false;
  }
}

} // end touch guard
