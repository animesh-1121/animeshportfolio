/* Card Deal — vanilla port of the React <CardDeal> component.
 *
 * Cards are dealt into a grid as you scroll: each rises from the lower corner on its side, curled on its inner edge
 * like a sheet of paper, filled with the light while it flies, then flattens into its cell and the light drains out.
 * The light behind the grid grows as the cards land and follows the pointer through the gaps.
 *
 * Markup:
 *   <section class="deal" data-columns="2" data-aspect="0.6" data-length="3.6" data-curl="100" data-tint="#2b59ff">
 *     <div class="deal-pane"> …background layers (read --p, --form, --pan)…
 *       <template class="deal-src"><div data-deal data-label="…">…face…</div> …</template>
 *     </div>
 *   </section>
 * Colour a face with var(--deal-bg), var(--deal-ink) and var(--deal-mute) so the lit copy picks up the light.
 */
(() => {
  const SEG = 24; // strips per card, so the curl reads as one smooth bend
  const HALF = SEG / 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  const el = (cls, tag = 'div') => { const e = document.createElement(tag); e.className = cls; return e; };

  /** A card's face: plain, the same face filled with the light under a soft mask, and the shading. */
  function face(content) {
    const frag = document.createDocumentFragment();
    const plain = el('deal-layer'); plain.append(content.cloneNode(true));
    const lit = el('deal-layer deal-lit'); lit.append(content.cloneNode(true));
    frag.append(plain, lit, el('deal-shade', 'span'), el('deal-edge-r', 'span'), el('deal-edge-l', 'span'));
    return frag;
  }

  /** One strip of a card: its slice of the face, and the next strip hinged on its far edge. */
  function strip(content, side, k) {
    const a = side > 0 ? 0.5 + k / SEG : 0.5 - (k + 1) / SEG;
    const b = 1 - a - 1 / SEG;
    // Each strip overlaps its neighbours by a pixel, so no hairline shows between them.
    const pct = (v) => `calc(${(v * 100).toFixed(3)}% - 1px)`;
    const s = el('deal-strip');
    s.style.width = k === 0 ? `${100 / SEG}%` : '100%';
    if (side > 0) {
      s.style.left = k === 0 ? '50%' : '100%';
      s.style.transformOrigin = '0 50%';
      s.style.transform = `rotateY(calc(var(--r) * ${k === 0 ? 0.5 : 1}deg))`;
    } else {
      s.style.right = k === 0 ? '50%' : '100%';
      s.style.transformOrigin = '100% 50%';
      s.style.transform = `rotateY(calc(var(--l) * ${k === 0 ? -0.5 : -1}deg))`;
    }
    const clip = el('deal-clip');
    clip.style.left = `${(-a * SEG * 100).toFixed(3)}%`;
    clip.style.width = `${SEG * 100}%`;
    clip.style.clipPath = `inset(0 ${pct(b)} 0 ${pct(a)})`;
    clip.append(face(content));
    s.append(clip);
    if (k + 1 < HALF) {
      const wrap = el('deal-3d');
      wrap.append(strip(content, side, k + 1));
      s.append(wrap);
    }
    return s;
  }

  function mount(sec) {
    const pane = sec.querySelector('.deal-pane');
    const tpl = sec.querySelector('template.deal-src');
    const sources = [...tpl.content.querySelectorAll('[data-deal]')];
    const num = (k, d) => (sec.dataset[k] != null ? parseFloat(sec.dataset[k]) : d);
    const settings = {
      columns: num('columns', 2), aspect: num('aspect', 0.6), length: num('length', 3.6),
      curl: num('curl', 100), headroom: num('headroom', 0.16), footroom: num('footroom', 0.12),
    };
    pane.style.setProperty('--tint', sec.dataset.tint || '#0a45ff');
    pane.style.setProperty('--tint-ink', sec.dataset.tintInk || '#ffffff');

    // The light behind the grid, the 3D stage, and a list for screen readers.
    const light = el('deal-light'); light.setAttribute('aria-hidden', 'true');
    const stage = el('deal-stage'); stage.setAttribute('aria-hidden', 'true');
    const list = el('sr-only', 'ul');
    const els = sources.map((src) => {
      const content = src.cloneNode(true);
      const card = el('deal-card');
      card.style.visibility = 'hidden';
      // Bent, the card is a chain of strips; flat, it's one face, so no seam shows along its edges.
      const strips = el('deal-3d');
      strips.append(strip(content, 1, 0), strip(content, -1, 0));
      const flat = el('deal-flat');
      flat.style.visibility = 'hidden';
      flat.append(face(content));
      card.append(strips, flat);
      stage.append(card);
      const li = document.createElement('li');
      li.textContent = src.dataset.label || src.textContent.trim();
      list.append(li);
      return card;
    });
    pane.append(light, stage, list);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = els.length;
    let raf = 0, then = performance.now(), P = -1, W = 0, H = 0;
    let size = { w: 0, h: 0 }, grid = [], overflow = 0, side = [];
    let box = { x: 0, y: 0, w: 0, h: 0 };
    const glow = { x: 0, y: 0, tx: 0, ty: 0 };

    const layout = () => {
      W = pane.clientWidth;
      H = pane.clientHeight;
      const { columns, aspect, length, headroom, footroom } = settings;
      // Phones get one column at full width; when that's taller than the screen the section grows and the stack
      // scrolls up as the cards land, so every card is seen arriving.
      const phone = W < 640;
      const cols = phone ? 1 : Math.min(columns, n);
      const rows = Math.ceil(n / cols);
      const gap = phone ? 14 : Math.min(22, Math.max(12, W * 0.014));
      const availW = Math.min(W * 0.9, 1100);
      const availH = H * (1 - headroom - footroom);
      const w = phone
        ? Math.min(availW, 520)
        : Math.min((availW - gap * (cols - 1)) / cols, (availH - gap * (rows - 1)) / rows / aspect);
      size = { w, h: w * aspect };
      const totalW = cols * w + (cols - 1) * gap;
      const totalH = rows * size.h + (rows - 1) * gap;
      overflow = Math.max(0, totalH - availH);
      const top = H * headroom + Math.max(0, (availH - totalH) / 2) - H / 2;
      side = els.map((_, i) => (cols === 1 ? (i % 2 ? 1 : -1) : i % cols < cols / 2 ? -1 : 1));
      grid = els.map((_, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        return { x: -totalW / 2 + c * (w + gap) + w / 2, y: top + r * (size.h + gap) + size.h / 2 };
      });
      box = { x: -totalW / 2, y: top, w: totalW, h: totalH };
      els.forEach((card) => {
        card.style.width = `${w}px`;
        card.style.height = `${size.h}px`;
        card.style.margin = `${-size.h / 2}px 0 0 ${-w / 2}px`;
      });
      pane.style.perspective = `${Math.max(900, W * 1.1)}px`;
      sec.style.height = `calc(${length} * 100svh + ${Math.round(overflow * 1.6)}px)`;
    };

    let running = false, visible = true;

    const frame = (now) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const { curl } = settings;
      const rect = sec.getBoundingClientRect();
      const target = reduced ? 1 : clamp(-rect.top / Math.max(1, rect.height - H));
      P = P < 0 ? target : P + (target - P) * (1 - Math.exp(-dt * 7));
      pane.style.setProperty('--p', P.toFixed(4));

      // One card after another: each starts STEP after the last and takes FLIGHT to land.
      const START = 0.04;
      const FLIGHT = n > 1 ? (0.8 - START) / (1 + (n - 1) * 0.32) : 0.76;
      const STEP = FLIGHT * 0.32;
      const pt = clamp((P - (START + FLIGHT * 0.8)) / (0.95 - (START + FLIGHT * 0.8)));
      const pan = overflow * smooth(pt);
      pane.style.setProperty('--pan', pan.toFixed(1));

      let landed = 0;
      els.forEach((card, i) => {
        const g = { x: grid[i].x, y: grid[i].y - pan };
        const s = side[i];
        const run = reduced ? 9 : (P - START - i * STEP) / FLIGHT;
        const t = clamp(run);
        // Rising from below its own corner, almost straight up into the cell, fast then settling.
        const e = 1 - (1 - t) ** 1.45;
        const u = 1 - e;
        const from = { x: g.x + s * W * 0.2, y: H / 2 + size.h * 0.75 + H * 0.08 };
        const via = { x: g.x + s * W * 0.03, y: g.y + H * 0.3 };
        const x = u * u * from.x + 2 * u * e * via.x + e * e * g.x;
        const y = u * u * from.y + 2 * u * e * via.y + e * e * g.y;
        const z = Math.sin(Math.PI * t) * 140;
        // Nearly edge on and steeply turned, untwisting a little more slowly than it rises.
        const v = (1 - t) ** 1.5;
        const rx = 28 * v;
        const ry = -s * 62 * v ** 1.3;
        const rz = -s * 58 * v ** 1.2;
        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
        card.style.visibility = t <= 0 ? 'hidden' : 'visible';

        // Curled on its inner edge, and still a little curled until it's down.
        const bend = reduced ? 0 : curl * (1 - t) ** 1.2;
        const inner = bend / HALF;
        const outer = (bend * 0.08) / HALF;
        const flat = bend < 0.25;
        card.children[0].style.visibility = flat ? 'hidden' : '';
        card.children[1].style.visibility = flat ? '' : 'hidden';
        card.style.setProperty('--r', (s < 0 ? inner : outer).toFixed(3));
        card.style.setProperty('--l', (s < 0 ? outer : inner).toFixed(3));
        const facing = Math.cos((ry * Math.PI) / 180) * Math.cos((rx * Math.PI) / 180);
        card.style.setProperty('--sh', (0.35 * (1 - facing * facing)).toFixed(3));
        const edge = Math.min(0.32, bend / 320).toFixed(3);
        card.style.setProperty('--edge-r', s < 0 ? edge : '0');
        card.style.setProperty('--edge-l', s < 0 ? '0' : edge);
        // Filled with the light as it rises, drained back into the top right corner about as the next lands.
        card.style.setProperty('--fill',
          (reduced ? 0 : smooth(clamp(t / 0.55)) * (1 - smooth(clamp((run - 0.95) / 0.4)))).toFixed(3));
        landed += smooth(clamp((t - 0.6) / 0.4)) / n;
      });
      pane.style.setProperty('--form', landed.toFixed(3));

      // The light follows the pointer once the cards are down, and rests in the middle when the pointer is away.
      const k = 1 - Math.exp(-dt * 6);
      glow.x += (glow.tx - glow.x) * k;
      glow.y += (glow.ty - glow.y) * k;
      light.style.setProperty('--gx', `${(W / 2 + glow.x).toFixed(1)}px`);
      light.style.setProperty('--gy', `${(H / 2 + glow.y).toFixed(1)}px`);

      // Rest once the scroll has eased in and the light has caught up, or when off screen.
      const moving = Math.abs(target - P) > 1e-4 || Math.abs(glow.tx - glow.x) + Math.abs(glow.ty - glow.y) > 0.5;
      if (visible && moving) raf = requestAnimationFrame(frame);
      else running = false;
    };

    const wake = () => {
      if (running || !visible) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, { rootMargin: '100px' }).observe(sec);
    addEventListener('scroll', wake, { passive: true });

    layout();
    new ResizeObserver(() => { layout(); wake(); }).observe(pane);
    wake();

    const onLeave = () => { glow.tx = 0; glow.ty = box.y + box.h / 2; wake(); };
    onLeave();
    pane.addEventListener('pointermove', (e) => {
      const b = pane.getBoundingClientRect();
      glow.tx = e.clientX - b.left - b.width / 2;
      glow.ty = e.clientY - b.top - b.height / 2;
      wake();
    });
    pane.addEventListener('pointerleave', onLeave);
  }

  document.querySelectorAll('section.deal').forEach(mount);
})();
