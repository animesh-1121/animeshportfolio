/* Glass Folder Cards — vanilla port of the React <GlassFolder> component.
 *
 * A back panel holding generated artwork, the files the folder contains, and a frosted-glass front panel hinged on
 * its bottom edge. Hover leans the glass toward you; click (or Enter / Space) opens it and fans the files out.
 *
 * Usage: GlassFolder(mountElement, { label, meta, tone, art, seed, files: [{ name, meta, art, image, href }],
 *                                    labelPlacement, width, appearDelay })
 * Folders with a data-folder='{"label":…}' attribute are mounted automatically.
 */
(() => {
  // #region art ------------------------------------------------------------------------------------------------
  const ART_PRESETS = {
    aurora: { style: 'streak', colors: ['#f4efe9', '#e9c2b8', '#c2433f', '#2a1e2a', '#22395e', '#6f97c2', '#e5edf4'], scale: 0.7, warp: 1.4, angle: -0.62, gloss: 0.18, veins: 0 },
    ember: { style: 'marble', colors: ['#07090c', '#16252c', '#3d5f68', '#1a1416', '#a3201a', '#ef4a2b', '#ff8a5c'], scale: 0.62, warp: 3.2, angle: -0.5, gloss: 0.55, veins: 0.6 },
    dusk: { style: 'marble', colors: ['#120c18', '#3e2850', '#8f6c9c', '#2b1a24', '#b3502f', '#eab08a', '#fbe7d2'], scale: 0.75, warp: 3.6, angle: 0.8, gloss: 0.5, veins: 0.5 },
    glacier: { style: 'streak', colors: ['#f7f8fa', '#d9e2ea', '#9fb4c7', '#e8edf2', '#bccbd8', '#ffffff'], scale: 0.7, warp: 1.6, angle: 0.35, gloss: 0.25, veins: 0 },
    verdant: { style: 'marble', colors: ['#070b08', '#173024', '#4f7a5a', '#141812', '#a7843a', '#e9cf87', '#fbf3d6'], scale: 0.7, warp: 3.4, angle: 2.1, gloss: 0.5, veins: 0.5 },
    cobalt: { style: 'streak', colors: ['#f3f6ff', '#b9c8ff', '#2b59ff', '#0b1a4d', '#5b3cc4', '#9f8cff', '#eef1ff'], scale: 0.7, warp: 1.5, angle: -0.4, gloss: 0.22, veins: 0 },
  };

  function hexToRgb(hex) {
    let h = hex.trim().replace(/^#/, '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = /^[0-9a-f]{6}$/i.test(h) ? parseInt(h, 16) : 0x808080;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashString(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function makeFbm(seed) {
    const r = rng(seed);
    const perm = new Uint8Array(512), grad = new Float32Array(512), p = [];
    for (let i = 0; i < 256; i++) p.push(i);
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = p[i]; p[i] = p[j]; p[j] = t; }
    for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
    for (let i = 0; i < 256; i++) { const a = r() * Math.PI * 2; grad[i * 2] = Math.cos(a); grad[i * 2 + 1] = Math.sin(a); }
    const noise = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
      const h00 = perm[X + perm[Y]] * 2, h10 = perm[X + 1 + perm[Y]] * 2, h01 = perm[X + perm[Y + 1]] * 2, h11 = perm[X + 1 + perm[Y + 1]] * 2;
      const d00 = grad[h00] * xf + grad[h00 + 1] * yf;
      const d10 = grad[h10] * (xf - 1) + grad[h10 + 1] * yf;
      const d01 = grad[h01] * xf + grad[h01 + 1] * (yf - 1);
      const d11 = grad[h11] * (xf - 1) + grad[h11 + 1] * (yf - 1);
      const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
      return d00 + u * (d10 - d00) + v * (d01 - d00 + u * (d11 - d01 - d10 + d00));
    };
    return (x, y, octaves) => {
      let sum = 0, amp = 0.5;
      for (let i = 0; i < octaves; i++) {
        sum += amp * noise(x, y);
        const nx = 1.6 * x + 1.2 * y + 7.1;
        y = -1.2 * x + 1.6 * y + 3.3; x = nx; amp *= 0.5;
      }
      return sum;
    };
  }

  /** The artwork as a job spread over several frames: a twice domain-warped field shaded as a liquid surface. */
  function createArtJob(width, height, recipe, seed) {
    const w = Math.max(1, Math.round(width)), h = Math.max(1, Math.round(height));
    const colors = recipe.colors.length >= 2 ? recipe.colors : ['#111111', '#eeeeee'];
    const stops = colors.map((c, i) => ({ t: i / (colors.length - 1), c: hexToRgb(c) }));
    const scale = recipe.scale ?? 0.7, warp = recipe.warp ?? 3, gloss = recipe.gloss ?? 0.4, veins = recipe.veins ?? 0;
    const streak = recipe.style === 'streak';
    const fbm = makeFbm(seed * 977 + 13);
    const r = rng(seed + 1);
    const ox = r() * 50, oy = r() * 50;
    const angle = (recipe.angle ?? 0) + (r() - 0.5) * 0.5;
    const ca = Math.cos(angle), sa = Math.sin(angle), m = Math.min(w, h);
    const gw = Math.ceil(w / 2) + 3, gh = Math.ceil(h / 2) + 3;
    const G = new Float32Array(gw * gh), GQ = new Float32Array(gw * gh);
    const F = new Float32Array(w * h), Q = new Float32Array(w * h);
    const pixels = new Uint8ClampedArray(w * h * 4);
    let row = 0;

    const field = (gy) => {
      for (let gx = 0; gx < gw; gx++) {
        const u = ((gx - 1) * 2 - w / 2) / m, v = ((gy - 1) * 2 - h / 2) / m;
        let px = (u * ca - v * sa) * scale, py = (u * sa + v * ca) * scale;
        if (streak) { px *= 0.14; py *= 2.2; }
        px += ox; py += oy;
        const qx = fbm(px, py, 3), qy = fbm(px + 5.2, py + 1.3, 3);
        const rx = fbm(px + warp * qx + 1.7, py + warp * qy + 9.2, 3);
        const ry = fbm(px + warp * qx + 8.3, py + warp * qy + 2.8, 3);
        G[gy * gw + gx] = fbm(px + warp * rx, py + warp * ry, 4);
        GQ[gy * gw + gx] = Math.sqrt(qx * qx + qy * qy);
      }
    };
    const upsample = () => {
      const cr = (a, b, c, d) => (-a + 9 * b + 9 * c - d) / 16;
      const T = new Float32Array(w * gh);
      for (let gy = 0; gy < gh; gy++) {
        const rr = gy * gw;
        for (let x = 0; x < w; x++) {
          const c = (x >> 1) + 1;
          T[gy * w + x] = x & 1 ? cr(G[rr + c - 1], G[rr + c], G[rr + c + 1], G[rr + c + 2]) : G[rr + c];
        }
      }
      for (let y = 0; y < h; y++) {
        const c = (y >> 1) + 1;
        for (let x = 0; x < w; x++) {
          F[y * w + x] = y & 1 ? cr(T[(c - 1) * w + x], T[c * w + x], T[(c + 1) * w + x], T[(c + 2) * w + x]) : T[c * w + x];
          const gx = (x >> 1) + 1;
          const q0 = GQ[c * gw + gx];
          const qx = x & 1 ? (q0 + GQ[c * gw + gx + 1]) / 2 : q0;
          const q1 = y & 1 ? (x & 1 ? (GQ[(c + 1) * gw + gx] + GQ[(c + 1) * gw + gx + 1]) / 2 : GQ[(c + 1) * gw + gx]) : qx;
          Q[y * w + x] = (qx + q1) / 2;
        }
      }
    };
    const colorize = () => {
      const sample = [];
      const stride = Math.max(1, Math.floor(F.length / 4096));
      for (let i = 0; i < F.length; i += stride) sample.push(F[i]);
      sample.sort((a, b) => a - b);
      const lo = sample[Math.floor(sample.length * 0.02)], hi = sample[Math.floor(sample.length * 0.98)];
      const k = 1 / (hi - lo || 1);
      const lx = -0.55, ly = -0.65, lz = 0.52, slope = k * m * 0.012;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          let t = (F[i] - lo) * k;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          let j = 1;
          while (j < stops.length - 1 && stops[j].t < t) j++;
          const a = stops[j - 1], b = stops[j];
          let f = (t - a.t) / (b.t - a.t || 1);
          f = f < 0 ? 0 : f > 1 ? 1 : f;
          f = f * f * (3 - 2 * f);
          const gx = (F[x < w - 1 ? i + 1 : i] - F[x > 0 ? i - 1 : i]) * slope;
          const gy = (F[y < h - 1 ? i + w : i] - F[y > 0 ? i - w : i]) * slope;
          const nd = (-gx * lx - gy * ly + lz) / Math.sqrt(gx * gx + gy * gy + 1);
          const spec = Math.pow(nd > 0 ? nd : 0, 24) * gloss * 255;
          const silk = 1 + 0.035 * Math.sin(t * 150 + Q[i] * 24);
          const vein = veins * Math.max(0, 1 - Math.abs(Q[i] - 0.42) * 14) * 0.6;
          const lit = (0.82 + 0.28 * nd) * silk * (1 - vein);
          pixels[i * 4] = (a.c[0] + (b.c[0] - a.c[0]) * f) * lit + spec;
          pixels[i * 4 + 1] = (a.c[1] + (b.c[1] - a.c[1]) * f) * lit + spec;
          pixels[i * 4 + 2] = (a.c[2] + (b.c[2] - a.c[2]) * f) * lit + spec;
          pixels[i * 4 + 3] = 255;
        }
      }
    };
    const step = (rows) => {
      if (row >= gh) return true;
      const end = Math.min(gh, row + Math.max(1, rows));
      while (row < end) field(row++);
      if (row < gh) return false;
      upsample(); colorize();
      return true;
    };
    return { width: w, height: h, pixels, step };
  }
  const fanSlot = (index, count) => (count <= 1 ? 0 : (index / (count - 1)) * 2 - 1);
  // #endregion

  // One shared painter: every folder queues its art here and the queue spends a few ms a frame, so nothing janks.
  const recipeOf = (art) => (typeof art === 'string' ? ART_PRESETS[art] : art);
  const artCache = new Map();
  const queue = [];
  let pumping = false;
  function pump() {
    if (pumping) return;
    pumping = true;
    const tick = () => {
      const until = performance.now() + 7;
      while (queue.length && performance.now() < until) {
        const head = queue[0];
        if (head.job.step(4)) {
          queue.shift();
          const c = document.createElement('canvas');
          c.width = head.job.width; c.height = head.job.height;
          c.getContext('2d').putImageData(new ImageData(head.job.pixels, c.width, c.height), 0, 0);
          head.done(c);
        }
      }
      if (queue.length) requestAnimationFrame(tick); else pumping = false;
    };
    requestAnimationFrame(tick);
  }
  function paint(recipe, seed, w, h, priority) {
    const key = JSON.stringify([recipe, seed, w, h]);
    let p = artCache.get(key);
    if (!p) {
      p = new Promise((done) => {
        let at = queue.length;
        while (at > 1 && queue[at - 1].priority > priority) at--;
        queue.splice(at, 0, { job: createArtJob(w, h, recipe, seed), priority, done });
        pump();
      });
      artCache.set(key, p);
    }
    return p;
  }
  function artCanvas(art, seed, w, h, density, priority, cls) {
    const c = document.createElement('canvas');
    c.className = cls;
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = `width:${w}px;height:${h}px;max-width:none`;
    paint(recipeOf(art), seed, Math.round(w * density), Math.round(h * density), priority).then((src) => {
      c.width = src.width; c.height = src.height;
      c.getContext('2d').drawImage(src, 0, 0);
      c.dataset.ready = '';
    });
    return c;
  }

  // Geometry, in the folder's own units: drawn at 340 × 272 and scaled to `width`.
  const W = 340, H = 272, HEADROOM = 54, FRONT_TOP = 74, FRONT_H = H - FRONT_TOP, SHEET_W = 272, SHEET_H = 184;
  const BACK_PATH = 'M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z';
  const FRONT_PATH = 'M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 ' + (FRONT_H - 22) +
    'A22 22 0 0 1 318 ' + FRONT_H + 'L22 ' + FRONT_H + 'A22 22 0 0 1 0 ' + (FRONT_H - 22) + 'Z';
  const MAX_VISIBLE = 5;
  const SVGNS = 'http://www.w3.org/2000/svg';
  let uidN = 0;

  const h = (tag, cls, attrs) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };
  const svg = (tag, attrs) => {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };

  function GlassFolder(mountEl, opts = {}) {
    const {
      label = 'My Files', meta, tone = 'light', art = 'aurora', seed = 3, image, files = [],
      labelPlacement = 'bottom-left', width = 340, appear = true, appearDelay = 0, onFileSelect,
    } = opts;
    const uid = 'gf' + uidN++;
    const k = width / W;
    const density = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1)) * k;
    let open = false;

    const root = h('div', 'gf-root', { 'data-tone': tone, 'data-place': labelPlacement });
    root.style.width = width + 'px';
    root.style.height = (H + HEADROOM) * k + 'px';
    const stage = h('div', 'gf-stage');
    stage.style.transform = `translateY(${HEADROOM * k}px) scale(${k})`;
    const tilt = h('div', 'gf-tilt');
    tilt.append(h('div', 'gf-shadow', { 'aria-hidden': 'true' }));

    // back panel and its artwork
    const back = h('div', 'gf-back', { 'aria-hidden': 'true' });
    back.style.clipPath = `path('${BACK_PATH}')`;
    if (image) back.append(h('img', 'gf-art', { src: image, alt: '', width: W + 24, height: H + 24, draggable: 'false' }));
    else if (art !== 'none') back.append(artCanvas(art, seed, W + 24, H + 24, density, 0, 'gf-art'));
    back.append(h('div', 'gf-back-sheen'));
    const backRim = svg('svg', { class: 'gf-rim gf-back-rim', viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
    backRim.append(svg('path', { d: BACK_PATH }));
    tilt.append(back, backRim);

    // the frosted front panel, hinged on its bottom edge
    const front = h('div', 'gf-front');
    front.style.clipPath = `path('${FRONT_PATH}')`;
    front.append(h('div', 'gf-tint', { 'aria-hidden': 'true' }), h('div', 'gf-spec', { 'aria-hidden': 'true' }));
    const frontRim = svg('svg', { class: 'gf-rim gf-front-rim', viewBox: `0 0 ${W} ${FRONT_H}`, 'aria-hidden': 'true' });
    const defs = svg('defs', {});
    const lg = svg('linearGradient', { id: 'gf-rim-' + uid, x1: '0', y1: '0', x2: '0', y2: '1' });
    [['0', '0.95'], ['0.35', '0.35'], ['1', '0.12']].forEach(([o, a]) => lg.append(svg('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': a })));
    defs.append(lg);
    frontRim.append(defs, svg('path', { d: FRONT_PATH, stroke: `url(#gf-rim-${uid})` }));
    const count = files.length;
    const items = count + (count === 1 ? ' item' : ' items');
    const hit = h('button', 'gf-hit', { type: 'button', 'aria-expanded': 'false', 'aria-label': `Open ${label}, ${items}` });
    const lab = h('div', 'gf-label');
    const title = h('span', 'gf-title'); title.textContent = label;
    const metaEl = h('span', 'gf-meta'); metaEl.textContent = meta ?? items;
    lab.append(title, metaEl);
    front.append(frontRim, hit, lab);
    tilt.append(front);

    // the contents: after the glass in tab order, beneath it on screen
    const filesEl = h('div', 'gf-files', { role: 'list', 'aria-label': label + ' contents' });
    const start = Math.max(0, count - MAX_VISIBLE);
    const visible = files.slice(start);
    visible.forEach((file, v) => {
      const slot = fanSlot(v, visible.length);
      const jitter = rng(hashString(file.name) + start + v);
      const picture = !!(file.art || file.image);
      const sheet = file.href
        ? h('a', '', { href: file.href, target: '_blank', rel: 'noopener noreferrer' })
        : h('button', '', { type: 'button' });
      sheet.className = 'gf-sheet' + (picture ? ' gf-sheet--art' : '');
      sheet.style.setProperty('--gf-slot', slot);
      sheet.style.setProperty('--gf-depth', visible.length - 1 - v);
      sheet.style.setProperty('--gf-jx', ((jitter() - 0.5) * 10).toFixed(2) + 'px');
      sheet.style.setProperty('--gf-jr', ((jitter() - 0.5) * 3.2).toFixed(2) + 'deg');
      sheet.style.zIndex = v + 1;
      if (picture) {
        if (file.image) sheet.append(h('img', 'gf-sheet-art', { src: file.image, alt: '', width: SHEET_W, height: SHEET_H, draggable: 'false' }));
        else sheet.append(artCanvas(file.art, hashString(file.name) % 997, SHEET_W, SHEET_H, Math.min(density, 1.25), 1, 'gf-sheet-art'));
      } else {
        const lines = h('span', 'gf-lines', { 'aria-hidden': 'true' });
        ['86%', '92%', '64%', '88%', '42%'].forEach((wd) => { const i = h('i'); i.style.width = wd; lines.append(i); });
        sheet.append(lines);
      }
      const head = h('span', 'gf-sheet-head');
      const nm = h('span', 'gf-sheet-name'); nm.textContent = file.name;
      head.append(nm);
      if (file.meta) { const mt = h('span', 'gf-sheet-meta'); mt.textContent = file.meta; head.append(mt); }
      sheet.append(head);
      sheet.addEventListener('click', () => onFileSelect && onFileSelect(file, start + v));
      const li = h('div', 'gf-sheet-slot', { role: 'listitem' });
      li.append(sheet);
      filesEl.append(li);
    });
    filesEl.inert = true;
    tilt.append(filesEl);
    stage.append(tilt);
    root.append(stage);
    mountEl.append(root);

    const setOpen = (next) => {
      open = next;
      root.toggleAttribute('data-open', open);
      hit.setAttribute('aria-expanded', String(open));
      hit.setAttribute('aria-label', `${open ? 'Close' : 'Open'} ${label}, ${items}`);
      filesEl.inert = !open;
    };
    hit.addEventListener('click', () => setOpen(!open));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { setOpen(false); hit.focus(); } });
    document.addEventListener('pointerdown', (e) => { if (open && !root.contains(e.target)) setOpen(false); });

    // entrance: assemble the first time the folder is on screen
    if (!appear || typeof IntersectionObserver === 'undefined') root.dataset.entered = '';
    else {
      const io = new IntersectionObserver((entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        setTimeout(() => { root.dataset.entered = ''; }, appearDelay);
      }, { threshold: 0.25 });
      io.observe(root);
    }

    // pointer: light and parallax follow the cursor, written once a frame
    let raf = 0, px = 0, py = 0;
    const write = () => { raf = 0; root.style.setProperty('--gf-px', px.toFixed(3)); root.style.setProperty('--gf-py', py.toFixed(3)); };
    root.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = root.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width) * 2 - 1;
      py = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(write);
    });
    root.addEventListener('pointerleave', () => { px = 0; py = 0; if (!raf) raf = requestAnimationFrame(write); });

    return { root, setOpen };
  }

  window.GlassFolder = GlassFolder;
  document.querySelectorAll('[data-folder]').forEach((m) => {
    try { GlassFolder(m, JSON.parse(m.dataset.folder)); } catch (err) { console.error('GlassFolder', err); }
  });
})();
