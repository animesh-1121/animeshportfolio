(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EMAIL = 'work.animeshtajne@gmail.com';

  /* ---------- Hero: split title into words and reveal one by one ---------- */
  const title = $('#hero-title');
  if (title) {
    let i = 0;
    const wrapWords = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          // glue leading punctuation (", " / ".") to the highlight before it so it never wraps alone
          const lead = child.textContent.match(/^[,.;:!?]+/);
          const prev = child.previousSibling;
          if (lead && prev && prev.classList && prev.classList.contains('w')) {
            const p = document.createElement('span');
            p.textContent = lead[0];
            p.style.transitionDelay = prev.firstChild.style.transitionDelay;
            prev.appendChild(p);
            child.textContent = child.textContent.slice(lead[0].length);
          }
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const inner = document.createElement('span'); inner.textContent = part;
            inner.style.transitionDelay = `${i++ * 45}ms`;
            w.appendChild(inner); frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.classList && child.classList.contains('hl')) {
          // keep highlight chips intact, animate them as one unit
          const w = document.createElement('span'); w.className = 'w';
          child.style.display = 'inline-block';
          child.style.transitionDelay = `${i++ * 45}ms`;
          child.replaceWith(w); w.appendChild(child);
        }
      });
    };
    wrapWords(title);
    requestAnimationFrame(() => requestAnimationFrame(() => title.classList.add('play')));
  }

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, .reveal-stagger').forEach((el) => io.observe(el));

  /* ---------- Count-up stats ---------- */
  const countUp = (el) => {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    if (reduceMotion) { el.textContent = target.toFixed(dec); return; }
    const dur = 1400; const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = (target * eased).toFixed(dec);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const statsIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { $$('[data-count]', e.target).forEach(countUp); statsIO.unobserve(e.target); }
    });
  }, { threshold: 0.4 });
  const stats = $('#stats'); if (stats) statsIO.observe(stats);

  /* ---------- Marquee: duplicate content for a seamless loop ---------- */
  $$('[data-marquee]').forEach((track) => {
    $$(':scope > *', track).forEach((item) => {
      const c = item.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c);
    });
  });

  /* ---------- Scroll progress + nav active indicator ---------- */
  const bar = $('#scroll-progress');
  const navLinks = $$('.nav-icon-btn');
  const indicator = $('#nav-indicator');
  const about = $('#about');
  const setActive = (idx) => {
    navLinks.forEach((l, i) => l.classList.toggle('is-active', i === idx));
    if (indicator) indicator.style.transform = `translateX(${idx * 44}px)`;
  };
  const onScroll = () => {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    if (bar) bar.style.transform = `scaleX(${p})`;
    if (about) setActive(about.getBoundingClientRect().top < window.innerHeight * 0.45 ? 1 : 0);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Toast + copy email ---------- */
  let toastTimer;
  const showToast = (msg) => {
    const t = $('#toast-pill'); $('#toast-message').textContent = msg;
    t.classList.add('show'); clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  };
  const copyText = (text) => navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject();

  $('#copy-email-btn')?.addEventListener('click', () => {
    const label = $('#copy-btn-label');
    copyText(EMAIL).then(() => {
      label.textContent = 'Copied to clipboard! ✓';
      setTimeout(() => { label.textContent = 'Reach out to me @animeshtajne'; }, 2400);
      showToast('Copied: ' + EMAIL);
    }).catch(() => showToast('Email: ' + EMAIL));
  });

  /* ---------- Project filters ---------- */
  const cards = $$('.work-card');
  const filterable = $$('.work-card, .proj-row');
  $$('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      const f = btn.dataset.filter;
      filterable.forEach((c) => c.classList.toggle('is-dimmed', f !== 'all' && !c.dataset.tags.split(' ').includes(f)));
    });
  });

  /* ---------- Card cursor spotlight ---------- */
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Demo: SyncAI pipeline ---------- */
  let syncRunning = false;
  $('#sync-btn')?.addEventListener('click', (e) => {
    if (syncRunning) return; syncRunning = true;
    const btn = e.currentTarget; btn.textContent = 'Running…';
    const steps = ['#pipe-step-1', '#pipe-step-2', '#pipe-step-3'].map((s) => $(s));
    steps.forEach((s) => s.classList.remove('step-active'));
    steps.forEach((s, i) => setTimeout(() => {
      steps.forEach((x) => x.classList.remove('step-active')); s.classList.add('step-active');
    }, i * 450));
    setTimeout(() => { btn.textContent = 'Done ✓'; }, 1350);
    setTimeout(() => { btn.textContent = 'Click to run ▶'; syncRunning = false; }, 2600);
  });

  /* ---------- Demo: Council critique cycle ---------- */
  const critiques = [
    '✓ Revised in 2 passes (99.4% agreement)',
    '✓ Hallucination caught: latency capped at 120ms',
    '✓ Consensus achieved across Claude & GPT-4o',
    '✓ Guardrails applied: schema validated',
  ];
  let ci = 0;
  $('#council-btn')?.addEventListener('click', () => {
    ci = (ci + 1) % critiques.length;
    const b3 = $('#council-b3-text'); b3.style.opacity = '0.2';
    setTimeout(() => { b3.textContent = critiques[ci]; b3.style.opacity = '1'; }, 180);
  });

  /* ---------- Demo: Scanalyze ---------- */
  const scans = [
    { score: '0.92 Anomaly', color: '#F87171', mode: 'CNN Active (CT)' },
    { score: '0.04 Baseline', color: '#34D399', mode: 'CNN Active (X-ray)' },
    { score: '0.78 Anomaly', color: '#F87171', mode: 'CNN Active (MRI)' },
    { score: '0.01 Clear', color: '#34D399', mode: 'CNN Active (CT)' },
  ];
  let si = 0;
  $('#scan-btn')?.addEventListener('click', () => {
    si = (si + 1) % scans.length; const c = scans[si];
    const lbl = $('#scan-score-lbl'); lbl.textContent = 'Score: …'; lbl.style.color = '#9CA3AF';
    $('#scan-mode-lbl').textContent = 'Scanning…';
    setTimeout(() => { lbl.textContent = `Score: ${c.score}`; lbl.style.color = c.color; $('#scan-mode-lbl').textContent = c.mode; }, 650);
  });

  /* ---------- Prompt block ---------- */
  $('#prompt-expand')?.addEventListener('click', (e) => {
    const body = $('#prompt-body'); const open = body.classList.toggle('open');
    e.currentTarget.textContent = open ? 'Collapse' : 'Show all';
    e.currentTarget.setAttribute('aria-expanded', String(open));
  });
  $('#prompt-copy')?.addEventListener('click', (e) => {
    const btn = e.currentTarget;
    copyText($('#prompt-text').innerText).then(() => {
      btn.textContent = 'Copied ✓'; btn.classList.add('ok');
      setTimeout(() => { btn.textContent = 'Copy prompt'; btn.classList.remove('ok'); }, 2000);
    }).catch(() => showToast('Copy failed — select the text instead'));
  });

  /* ---------- Chat with typing indicator (text-only, no HTML injection) ---------- */
  const knowledge = {
    'what do you build?': 'Reliable data and AI systems: multi-agent orchestration (Council Chambers), aviation co-pilots (SkyCoPilot), NLP risk analytics (RiskLens) and medical imaging (Scanalyze).',
    'ever won anything?': 'Yes! Four hackathon wins, including leading Team Crack Jack to 1st at TECHELONS 2026 (₹20,000) and 1st at Engineering India Day Expo 2025.',
    'where are you based?': 'Nagpur, India. Pursuing my B.Tech at St. Vincent Pallotti College of Engineering & Technology.',
    'what is your stack?': 'Python, FastAPI, SQL (PostgreSQL/MySQL), AWS, Docker, Node.js, PyTorch, data pipelines, MLOps and Gemini/LLM integration.',
  };
  const answerFor = (q) => {
    const l = q.toLowerCase().trim();
    if (knowledge[l]) return knowledge[l];
    if (/build|project|work/.test(l)) return 'I build SyncAI (real-time execution engine), Council Chambers (Mixture-of-Agents consensus), and Scanalyze (medical CNNs).';
    if (/hackathon|win|award|prize/.test(l)) return "4 wins: TECHELONS 2026 (1st, ₹20k, team lead), Hackathon 2025 (₹50k), BIT–Tadoba, and Engineering India Day Expo 2025. Plus 2nd runner-up at HackGenX (₹25k).";
    if (/stack|tech|python|language|tool/.test(l)) return 'Python, FastAPI, WebSockets, PyTorch, C++, SQLite, Docker, PostgreSQL, and LLM orchestration tools.';
    if (/intern|wooferzz|job|hire|role|available/.test(l)) return 'Open to Data Engineering, Backend and MLOps roles: remote or hybrid from Nagpur. Previously led the AI prompt engineering team at Wooferzz.';
    if (/adrix|agency|marketing|brand|ads|seo|client/.test(l)) return 'I co-founded Adrix (Jan 2026), an AI-driven agency for AI-generated content and ads. We grew 3 agri YouTube channels past 100K subs (monetized in 3 months), got a solar brand 300K+ Instagram views in 7 days, and built a course site serving ~800 users/day.';
    if (/where|based|location|city/.test(l)) return knowledge['where are you based?'];
    if (/college|study|cgpa|degree|university/.test(l)) return 'Third-year B.Tech (CSBS) at St. Vincent Pallotti, Nagpur, with an 8.82 CGPA. I also hold Google Cloud GenAI skill badges and HackerRank SQL (Intermediate).';
    return `Great question! I focus on agentic AI, real-time developer workflows, and medical deep learning. Reach me at ${EMAIL} for the deep dive.`;
  };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const stream = $('#chat-stream');
  const ask = (q) => {
    const row = el('div', 'qa-row');
    row.appendChild(el('div', 'msg-user', q));
    const wrap = el('div', 'msg-bot-wrap');
    wrap.appendChild(el('div', 'msg-bot-avatar', 'AT'));
    const bubble = el('div', 'msg-bot');
    const typing = el('span', 'typing'); typing.append(el('i'), el('i'), el('i'));
    bubble.style.padding = '0'; bubble.appendChild(typing);
    wrap.appendChild(bubble); row.appendChild(wrap); stream.appendChild(row);
    stream.scrollTop = stream.scrollHeight;
    setTimeout(() => {
      bubble.style.padding = ''; bubble.textContent = answerFor(q);
      stream.scrollTop = stream.scrollHeight;
    }, reduceMotion ? 0 : 700);
  };
  $$('.chat-prompt-pill').forEach((b) => b.addEventListener('click', () => ask(b.dataset.q)));
  $('#chat-form')?.addEventListener('submit', (e) => {
    e.preventDefault(); const input = $('#custom-chat-input');
    const v = input.value.trim(); if (!v) return; ask(v.slice(0, 200)); input.value = '';
  });

  /* ---------- Looping scene: agent trace with timecode + pause ---------- */
  const trace = [
    ['gemini', 'a1', 'draft → "Rollout verified across 3 regions."'],
    ['gpt-4o', 'a2', 'critic → claim 2 unsupported: no eu-west log'],
    ['claude', 'a3', 'critic → agrees; requests evidence for claim 2'],
    ['gemini', 'a1', 'revise → "Verified in 2 of 3 regions."'],
    ['gpt-4o', 'a2', 'check → supported · confidence 0.91'],
    ['claude', 'a3', 'check → supported · confidence 0.97'],
    ['council', 'ok', '✓ consensus 0.96 · 2 passes · 1.4s'],
  ];
  const traceBox = $('#scene-trace');
  const sceneBar = $('#scene-bar'); const sceneTime = $('#scene-time');
  const toggle = $('#scene-toggle');
  const LOOP = 8000; let elapsed = 0; let last = null; let paused = reduceMotion; let visible = false;
  if (traceBox) {
    trace.forEach(([who, cls, msg], i) => {
      const line = el('div', 'trace-line');
      const t = el('span', 't', `00:0${i}`);
      const w = el('span', cls, `${who.padEnd(8, ' ')}`);
      w.style.whiteSpace = 'pre';
      line.append(t, w, document.createTextNode(msg));
      traceBox.appendChild(line);
    });
  }
  const lines = $$('.trace-line');
  const render = () => {
    const p = elapsed / LOOP;
    if (sceneBar) sceneBar.style.width = `${p * 100}%`;
    const s = Math.floor(elapsed / 1000);
    if (sceneTime) sceneTime.textContent = `00:0${s} / 00:08`;
    const shown = Math.floor((elapsed / LOOP) * (lines.length + 1.2));
    lines.forEach((l, i) => l.classList.toggle('on', i < shown));
  };
  const loop = (now) => {
    if (last == null) last = now;
    const dt = now - last; last = now;
    if (!paused && visible) { elapsed = (elapsed + dt) % LOOP; render(); }
    requestAnimationFrame(loop);
  };
  if (reduceMotion) { elapsed = LOOP - 1; render(); }
  if (toggle) {
    toggle.textContent = paused ? '▶ Play' : '❚❚ Pause';
    toggle.addEventListener('click', () => {
      paused = !paused; toggle.textContent = paused ? '▶ Play' : '❚❚ Pause';
      toggle.setAttribute('aria-pressed', String(paused));
    });
  }
  const scene = $('#scene');
  if (scene) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.2 }).observe(scene);
  requestAnimationFrame(loop);

  /* ---------- Magnetic CTA ---------- */
  const mag = $('#magnetic');
  if (mag && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    const zone = mag.parentElement;
    zone.addEventListener('pointermove', (e) => {
      const r = mag.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2); const dy = e.clientY - (r.top + r.height / 2);
      const dist = Math.hypot(dx, dy);
      mag.style.transform = dist < 160 ? `translate(${dx * 0.25}px, ${dy * 0.3}px)` : '';
    });
    zone.addEventListener('pointerleave', () => { mag.style.transform = ''; });
  }

  /* ---------- IST clock ---------- */
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const clock = $('#live-ist-clock');
  const tickClock = () => { if (clock) clock.textContent = `${fmt.format(new Date())} IST`; };
  tickClock(); setInterval(tickClock, 1000);

  /* ---------- Photo modal ---------- */
  const modal = $('#photo-modal'); let lastFocus = null;
  const openModal = (src, caption) => {
    lastFocus = document.activeElement;
    $('#photo-modal-img').src = src; $('#photo-modal-img').alt = caption;
    $('#photo-modal-text').textContent = caption;
    modal.classList.add('active'); $('#photo-modal-close').focus();
  };
  const closeModal = () => { modal.classList.remove('active'); lastFocus?.focus(); };
  $$('[data-full]').forEach((b) => b.addEventListener('click', () => openModal(b.dataset.full, b.dataset.caption)));
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  $('#photo-modal-close').addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('active')) closeModal(); });
})();
