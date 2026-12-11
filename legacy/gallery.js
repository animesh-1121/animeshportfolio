(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const photos = (window.GALLERY || [])
    .filter((p) => p && p.src && p.date)
    .map((p) => ({ ...p, _d: new Date(p.date.length === 7 ? p.date + '-01' : p.date) }))
    .sort((a, b) => b._d - a._d);

  const fmtDate = (p) => {
    const d = p._d; if (isNaN(d)) return p.date;
    return p.date.length === 7 ? `${MONTHS[d.getMonth()]} ${d.getFullYear()}` : `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  /* ---------- hero word reveal (same effect as home) ---------- */
  const title = $('#hero-title');
  if (title) {
    let i = 0;
    [...title.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = el('span', 'w'); const inner = el('span', null, part);
          inner.style.transitionDelay = `${i++ * 50}ms`; w.appendChild(inner); frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else {
        const w = el('span', 'w'); child.style.display = 'inline-block';
        child.style.transitionDelay = `${i++ * 50}ms`; child.replaceWith(w); w.appendChild(child);
      }
    });
    requestAnimationFrame(() => requestAnimationFrame(() => title.classList.add('play')));
  }

  /* ---------- meta line ---------- */
  const years = [...new Set(photos.map((p) => p._d.getFullYear()))];
  const places = new Set(photos.map((p) => p.place).filter(Boolean));
  const meta = $('#gallery-meta');
  [[photos.length, 'photos'], [years.length, years.length === 1 ? 'year' : 'years'], [places.size, 'places']].forEach(([n, l]) => {
    const s = el('span', 'gm-item'); s.append(el('strong', null, String(n)), document.createTextNode(' ' + l)); meta.appendChild(s);
  });

  /* ---------- filters ---------- */
  const tags = ['all', ...new Set(photos.map((p) => p.tag).filter(Boolean))];
  let activeTag = 'all';
  let view = 'timeline';
  try { view = localStorage.getItem('gallery-view') || 'timeline'; } catch (e) { /* storage blocked */ }
  const filtersBox = $('#gallery-filters');
  tags.forEach((t) => {
    const b = el('button', 'filter-pill'); b.type = 'button'; b.dataset.tag = t;
    b.textContent = t === 'all' ? 'All' : t[0].toUpperCase() + t.slice(1);
    const count = t === 'all' ? photos.length : photos.filter((p) => p.tag === t).length;
    b.appendChild(el('span', 'count', String(count)));
    b.setAttribute('aria-pressed', String(t === activeTag));
    b.addEventListener('click', () => { activeTag = t; $$('[data-tag]', filtersBox).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); render(); });
    filtersBox.appendChild(b);
  });
  $$('[data-view]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.view === view));
    b.addEventListener('click', () => {
      view = b.dataset.view; try { localStorage.setItem('gallery-view', view); } catch (e) { /* ignore */ }
      $$('[data-view]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); render();
    });
  });

  /* ---------- render ---------- */
  const root = $('#gallery-root');
  let visible = [];
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

  const tile = (p, idx) => {
    const b = el('button', 'g-tile' + (p.featured ? ' featured' : '')); b.type = 'button';
    b.setAttribute('aria-label', `Open photo: ${p.title}`);
    b.style.transitionDelay = `${(idx % 6) * 60}ms`;
    const img = el('img'); img.src = p.src; img.alt = p.title; img.loading = 'lazy'; img.decoding = 'async';
    img.addEventListener('load', () => b.classList.add('loaded'));
    const cap = el('span', 'g-cap');
    cap.append(el('span', 'g-title', p.title), el('span', 'g-date', fmtDate(p) + (p.place ? ' · ' + p.place : '')));
    b.append(img, cap);
    if (p.tag) b.appendChild(el('span', 'g-tag', p.tag));
    b.addEventListener('click', () => openLb(idx));
    io.observe(b);
    return b;
  };

  const render = () => {
    root.innerHTML = '';
    visible = photos.filter((p) => activeTag === 'all' || p.tag === activeTag);
    $('#gallery-empty').hidden = visible.length > 0;
    root.className = 'gallery-' + view;
    if (view === 'grid') {
      const grid = el('div', 'g-masonry');
      visible.forEach((p, i) => grid.appendChild(tile(p, i)));
      root.appendChild(grid);
      return;
    }
    // timeline: grouped by year with sticky year labels
    let i = 0;
    const byYear = new Map();
    visible.forEach((p) => { const y = p._d.getFullYear(); if (!byYear.has(y)) byYear.set(y, []); byYear.get(y).push(p); });
    byYear.forEach((list, y) => {
      const sec = el('section', 'g-year');
      const label = el('div', 'g-year-label');
      label.append(el('span', 'g-year-num', String(y)), el('span', 'g-year-count', `${list.length} ${list.length === 1 ? 'photo' : 'photos'}`));
      const grid = el('div', 'g-masonry');
      list.forEach((p) => grid.appendChild(tile(p, i++)));
      sec.append(label, grid);
      root.appendChild(sec);
    });
  };
  render();

  /* ---------- 3D spin ring: fill to at least 8 cards so the ring looks full ---------- */
  const ringBox = $('#spin-ring');
  if (ringBox && photos.length) {
    const reps = Math.max(1, Math.ceil(8 / photos.length));
    const ringPhotos = Array.from({ length: Math.min(photos.length * reps, 14) }, (_, k) => photos[k % photos.length]);
    ringPhotos.forEach((p) => {
      const it = el('div', 'spin-item');
      const img = el('img'); img.src = p.src; img.alt = ''; img.draggable = false; img.loading = 'lazy';
      it.append(img, el('span', null, p.title));
      it.onOpen = () => {
        // open in the lightbox among all photos
        activeTag = 'all'; $$('[data-tag]', filtersBox).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.tag === 'all')));
        render(); openLb(visible.indexOf(p));
      };
      ringBox.appendChild(it);
    });
  } else if (ringBox) {
    $('#spin-stage').remove(); document.querySelector('.spin-hint')?.remove();
  }

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'); let cur = 0; let lastFocus = null;
  const show = (i) => {
    cur = (i + visible.length) % visible.length; const p = visible[cur];
    const img = $('#lb-img'); img.classList.remove('in');
    img.onload = () => img.classList.add('in');
    img.src = p.src; img.alt = p.title;
    $('#lb-title').textContent = p.title;
    $('#lb-count').textContent = `${cur + 1} / ${visible.length}`;
    $('#lb-sub').textContent = [fmtDate(p), p.place, p.tag].filter(Boolean).join(' · ');
    $('#lb-note').textContent = p.note || '';
    $('#lb-prev').hidden = $('#lb-next').hidden = visible.length < 2;
  };
  const openLb = (i) => { lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; show(i); $('#lb-close').focus(); };
  const closeLb = () => { lb.hidden = true; document.body.style.overflow = ''; lastFocus?.focus(); };
  $('#lb-close').addEventListener('click', closeLb);
  $('#lb-prev').addEventListener('click', () => show(cur - 1));
  $('#lb-next').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  // swipe on touch
  let sx = null;
  lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  });

  /* ---------- shared bits: reveal, progress, magnetic CTA ---------- */
  $$('.reveal').forEach((n) => io.observe(n));
  const bar = $('#scroll-progress');
  const onScroll = () => {
    const h = document.documentElement;
    bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`;
  };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const mag = $('#magnetic');
  if (mag && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    const zone = mag.parentElement;
    zone.addEventListener('pointermove', (e) => {
      const r = mag.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2); const dy = e.clientY - (r.top + r.height / 2);
      mag.style.transform = Math.hypot(dx, dy) < 160 ? `translate(${dx * 0.25}px, ${dy * 0.3}px)` : '';
    });
    zone.addEventListener('pointerleave', () => { mag.style.transform = ''; });
  }
})();
