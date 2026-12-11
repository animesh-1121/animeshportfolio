/* Shared motion components (home + gallery):
   - custom cursor (dot + lagging ring), dark-section aware
   - stacking sticky cards that scale down as the next card covers them
   - 3D drag-to-spin ring
*/
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  /* ---------- custom cursor ---------- */
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (dot && ring && finePointer && !reduceMotion) {
    let mx = -100, my = -100, rx = -100, ry = -100;
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      document.body.classList.add('has-cursor');
      const t = e.target;
      document.body.classList.toggle('cursor-hover', !!t.closest('a, button, summary, [data-full], .spin-stage'));
      document.body.classList.toggle('cursor-dark', !!t.closest('.adrix-band, .cta-block, .prompt-card, .scene-tile, .bento-item-5, .lightbox'));
    }, { passive: true });
    document.addEventListener('pointerleave', () => document.body.classList.remove('has-cursor'));
    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------- stacking cards ---------- */
  const stack = document.getElementById('ax-stack');
  if (stack && !reduceMotion) {
    const cards = [...stack.querySelectorAll('.ax-card')];
    let ticking = false;
    const update = () => {
      ticking = false;
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) { card.style.transform = ''; card.style.filter = ''; return; }
        const a = card.getBoundingClientRect();
        const b = next.getBoundingClientRect();
        // how far the next card has slid over this one (0 → 1)
        const p = Math.min(1, Math.max(0, (a.bottom - b.top) / a.height));
        card.style.transform = `scale(${1 - p * 0.06})`;
        card.style.filter = `brightness(${1 - p * 0.35})`;
      });
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------- 3D drag-to-spin ring ---------- */
  const stage = document.querySelector('.spin-stage');
  const ringEl = stage && stage.querySelector('.spin-ring');
  if (stage && ringEl) {
    const items = [...ringEl.children];
    const n = items.length;
    const radius = () => (window.innerWidth < 768 ? 190 : 330) * Math.max(1, n / 8);
    const layout = () => items.forEach((it, i) => { it.style.transform = `rotateY(${(360 / n) * i}deg) translateZ(${radius()}px)`; });
    layout(); window.addEventListener('resize', layout);
    let angle = 0, vel = reduceMotion ? 0 : -0.12, dragging = false, lastX = 0, moved = 0;
    stage.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; moved = 0; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
      angle += dx * 0.35; vel = dx * 0.35;
    });
    const end = () => { dragging = false; };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    // a click (not a drag) opens the photo
    stage.addEventListener('click', (e) => {
      if (moved > 6) { e.stopPropagation(); e.preventDefault(); return; }
      const it = e.target.closest('.spin-item');
      if (it && typeof it.onOpen === 'function') it.onOpen();
    }, true);
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { angle += 360 / n; vel = 0; }
      if (e.key === 'ArrowRight') { angle -= 360 / n; vel = 0; }
    });
    const tick = () => {
      if (!dragging) {
        angle += vel;
        // ease back to a slow idle spin
        const idle = reduceMotion ? 0 : -0.12;
        vel += (idle - vel) * 0.03;
      }
      ringEl.style.transform = `rotateX(-6deg) rotateY(${angle}deg)`;
      requestAnimationFrame(tick);
    };
    tick();
  }
})();
