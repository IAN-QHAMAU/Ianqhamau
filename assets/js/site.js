/* Ian Kamau: site behaviour. No dependencies. */
document.documentElement.classList.add('js');

/* Sound: small CC0 clips from the UI SFX library (uisfx, public domain). They load on the first tap or key,
   because browsers block audio before that. The speaker button in the header mutes them and remembers it. */
const SFX = (() => {
  const src = (document.currentScript && document.currentScript.getAttribute('src')) || 'assets/js/site.js';
  const base = src.replace(/js\/site\.js.*$/, 'sfx/');
  const names = ['hover', 'press', 'select', 'toggle-on', 'toggle-off', 'water', 'bump', 'grab', 'throw', 'fall', 'send', 'success', 'error'];
  let ctx = null, on = true, last = {};
  try { on = localStorage.getItem('ik-sound') !== 'off'; } catch (e) {}
  const buffers = {};
  const load = n => buffers[n] || (buffers[n] = fetch(base + n + '.mp3').then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).catch(() => null));
  const unlock = () => {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    names.forEach(load);
  };
  addEventListener('pointerdown', unlock, { capture: true, passive: true });
  addEventListener('keydown', unlock, { capture: true });
  const play = (n, vol = 0.4, rate = 1, gap = 40) => {
    if (!on || !ctx) return;
    const now = performance.now();
    if (now - (last[n] || 0) < gap) return;
    last[n] = now;
    if (ctx.state === 'suspended') ctx.resume();
    load(n).then(buf => {
      if (!buf) return;
      const s = ctx.createBufferSource(), g = ctx.createGain();
      s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol;
      s.connect(g); g.connect(ctx.destination); s.start();
    });
  };
  const btn = document.querySelector('.sound-btn');
  const paint = () => { if (!btn) return; btn.setAttribute('aria-pressed', String(on)); btn.setAttribute('aria-label', on ? 'Sound effects on' : 'Sound effects off'); };
  paint();
  if (btn) btn.addEventListener('click', e => {
    e.stopPropagation();
    if (on) { play('toggle-off', 0.4); on = false; } else { on = true; play('toggle-on', 0.4); btn.classList.remove('is-playing'); void btn.offsetWidth; btn.classList.add('is-playing'); }
    try { localStorage.setItem('ik-sound', on ? 'on' : 'off'); } catch (e) {}
    paint();
  });
  // Everyday UI: a soft tick on hover, a press on click, a select on filter chips
  const fineHover = matchMedia('(hover: hover)').matches;
  document.addEventListener('pointerover', e => {
    if (!fineHover || e.pointerType !== 'mouse') return;
    const t = e.target.closest('a, button, [data-cursor], summary');
    if (!t || t.contains(e.relatedTarget) || t.classList.contains('sound-btn')) return;
    play('hover', 0.12, 1, 70);
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('a, button, summary');
    if (!t || t.classList.contains('sound-btn') || t.closest('[data-toybox]')) return;
    if (t.matches('[data-filter]')) play('select', 0.35);
    else if (t.matches('[type="submit"]')) play('send', 0.4);
    else play('press', 0.3);
  });
  return { play };
})();

/* Header border on scroll */
const header = document.querySelector('.site-header');
const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

/* Mobile menu */
const menuBtn = document.querySelector('.menu-btn');
if (menuBtn) {
  const close = () => { document.body.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); };
  menuBtn.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

/* Reveal on scroll */
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  reveals.forEach(el => { if (!el.closest('.hero')) io.observe(el); });
} else {
  reveals.forEach(el => el.classList.add('in'));
}

/* Logo intro, then the hero settles in once its assets are ready */
const root = document.documentElement;
const heroIn = () => document.querySelectorAll('.hero .reveal').forEach(el => el.classList.add('in'));
if (root.classList.contains('is-intro')) {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const loaded = new Promise(r => document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }));
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([Promise.all([loaded, fonts, wait(1600)]), wait(4000)]).then(() => {
    root.classList.add('is-intro-out');
    setTimeout(heroIn, 250);
    setTimeout(() => { root.classList.remove('is-intro', 'is-intro-out'); try { sessionStorage.setItem('ik-intro', '1'); } catch (e) {} }, 900);
  });
} else {
  const img = document.querySelector('.hero .portrait img');
  Promise.race([img && img.decode ? img.decode().catch(() => {}) : Promise.resolve(), new Promise(r => setTimeout(r, 700))]).then(() => requestAnimationFrame(heroIn));
}

/* Work filter */
const chips = document.querySelectorAll('[data-filter]');
const cards = document.querySelectorAll('[data-category]');
chips.forEach(chip => chip.addEventListener('click', () => {
  const f = chip.dataset.filter;
  chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
  cards.forEach(card => { card.hidden = f !== 'all' && card.dataset.category !== f; });
}));

/* Local time in Nairobi */
const clocks = document.querySelectorAll('[data-clock]');
if (clocks.length) {
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Nairobi' });
  const tick = () => { const t = `${fmt.format(new Date())} EAT`; clocks.forEach(c => { c.textContent = t; }); };
  tick();
  setInterval(tick, 30_000);
}

/* Enquiry form: composes an email in the visitor's own mail app (no backend, nothing stored) */
const form = document.getElementById('enquiry');
if (form) {
  const started = Date.now();
  const status = form.querySelector('[data-status]');
  const button = form.querySelector('button[type="submit"]');
  const defaultNote = status.textContent;
  const say = (msg, kind) => { if (kind === 'ok') SFX.play('success', 0.45); if (kind === 'error') SFX.play('error', 0.35); status.textContent = msg; status.className = `form-note${kind ? ` is-${kind}` : ''}`; };

  const mailtoFallback = d => {
    const name = d.name, org = d.org;
    const subject = `Project enquiry${org ? ` from ${org}` : name ? ` from ${name}` : ''}`;
    const body = [`Hi Ian,`, ``, d.message, ``,
      d.needs.length ? `What we need: ${d.needs.join(', ')}` : '',
      `Name: ${name}`, org ? `Organisation: ${org}` : '', d.phone ? `Phone: ${d.phone}` : '',
    ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
    window.location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(form);
    const data = {
      name: (f.get('name') || '').toString().trim(),
      org: (f.get('org') || '').toString().trim(),
      email: (f.get('email') || '').toString().trim(),
      phone: (f.get('phone') || '').toString().trim(),
      message: (f.get('message') || '').toString().trim(),
      needs: f.getAll('need').map(String),
      website: (f.get('website') || '').toString(),
      t: started,
    };
    button.disabled = true;
    say('Sending…');
    try {
      const r = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const out = await r.json().catch(() => ({}));
      if (r.ok && out.ok) {
        form.reset();
        say(`Thanks ${data.name.split(' ')[0] || ''}, it’s in my inbox. I’ll reply to ${data.email}.`.replace(' ,', ','), 'ok');
      } else if (r.status === 400) {
        say(out.error || 'Please check the form and try again.', 'error');
      } else {
        throw new Error(out.error || `HTTP ${r.status}`);
      }
    } catch {
      say('Couldn’t send from here, so your email app will open with the message filled in.', 'error');
      setTimeout(() => mailtoFallback(data), 900);
    } finally {
      button.disabled = false;
      setTimeout(() => { if (status.classList.contains('is-error')) return; if (!status.classList.contains('is-ok')) say(defaultNote); }, 8000);
    }
  });
}

/* Case study table of contents */
const tocLinks = document.querySelectorAll('.case-toc a');
if (tocLinks.length && 'IntersectionObserver' in window) {
  const map = new Map([...tocLinks].map(a => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      tocLinks.forEach(a => a.classList.remove('is-active'));
      map.get(e.target.id)?.classList.add('is-active');
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
}

/* Plot cursor: a data point with a crosshair ring and a live x/y readout, like hovering a chart.
   Widens on links, labels project cards, says "grab" over things that can be thrown. */
const cursor = document.querySelector('.cursor');
const fine = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
if (cursor && fine.matches) {
  document.documentElement.classList.add('has-cursor');
  const dot = cursor.querySelector('.cur-dot');
  const ring = cursor.querySelector('.cur-ring');
  const tag = cursor.querySelector('.cur-tag');
  let x = -100, y = -100, rx = x, ry = y, tx = x, ty = y, running = false, mode = '';
  const pad = n => String(Math.round(n)).padStart(4, '0');
  const readout = () => { if (!mode) tag.textContent = `x ${pad(x)}  y ${pad(y + scrollY)}`; };
  const tick = () => {
    rx += (x - rx) * 0.2; ry += (y - ry) * 0.2;
    tx += (x - tx) * 0.12; ty += (y - ty) * 0.12;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    tag.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    if (Math.abs(x - rx) + Math.abs(y - ry) + Math.abs(x - tx) + Math.abs(y - ty) > 0.4) requestAnimationFrame(tick); else running = false;
  };
  const go = () => { if (!running) { running = true; requestAnimationFrame(tick); } };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    if (cursor.classList.contains('is-hidden')) { rx = tx = x; ry = ty = y; cursor.classList.remove('is-hidden'); }
    readout(); go();
  }, { passive: true });
  addEventListener('scroll', readout, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
  addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.addEventListener('pointerover', e => {
    const t = e.target;
    const view = t.closest('[data-cursor]');
    const grab = t.closest('[data-grab]');
    const text = t.closest('input, textarea, select');
    const link = t.closest('a, button, summary, label, [role="button"]');
    mode = text ? 'text' : grab ? 'grab' : view ? 'view' : link ? 'link' : '';
    cursor.dataset.mode = mode;
    if (mode === 'view') tag.textContent = `${view.dataset.cursor} →`;
    else if (mode === 'grab') tag.textContent = grab.dataset.grab || 'Grab';
    else if (mode === 'link') tag.textContent = link.target === '_blank' ? 'Open ↗' : '';
    else readout();
  });
}

/* Hero water: a small wave simulation. The pointer leaves a wake, a click drops a stone,
   and the odd raindrop lands on its own. Light catches the wave crests; troughs go darker. */
const water = document.querySelector('.hero-water');
if (water) {
  const hero = water.parentElement;
  const ctx = water.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CELL = 6, DAMP = 0.982;
  let W = 0, H = 0, cols = 0, rows = 0, cur, prev, off, octx, img, raf = 0, visible = true, calm = 0, lastAmbient = 0, lx = null, ly = null;

  const layout = () => {
    const r = hero.getBoundingClientRect();
    W = Math.ceil(r.width); H = Math.ceil(r.height);
    cols = Math.ceil(W / CELL) + 2; rows = Math.ceil(H / CELL) + 2;
    cur = new Float32Array(cols * rows); prev = new Float32Array(cols * rows);
    off = document.createElement('canvas'); off.width = cols; off.height = rows;
    octx = off.getContext('2d'); img = octx.createImageData(cols, rows);
    water.width = W; water.height = H;
    ctx.clearRect(0, 0, W, H);
  };
  const drop = (x, y, radius, strength) => {
    const cx = x / CELL + 1, cy = y / CELL + 1;
    for (let j = -radius; j <= radius; j++) for (let i = -radius; i <= radius; i++) {
      const d = Math.hypot(i, j) / radius;
      if (d > 1) continue;
      const gx = Math.round(cx + i), gy = Math.round(cy + j);
      if (gx < 1 || gy < 1 || gx >= cols - 1 || gy >= rows - 1) continue;
      cur[gy * cols + gx] -= strength * (0.5 + 0.5 * Math.cos(d * Math.PI));
    }
    calm = 0; start();
  };
  const step = () => {
    let energy = 0;
    for (let y = 1; y < rows - 1; y++) for (let x = 1, i = y * cols + 1; x < cols - 1; x++, i++) {
      const v = ((cur[i - 1] + cur[i + 1] + cur[i - cols] + cur[i + cols]) * 0.5 - prev[i]) * DAMP;
      prev[i] = v; energy += v < 0 ? -v : v;
    }
    const t = cur; cur = prev; prev = t;
    return energy / (cols * rows);
  };
  const render = () => {
    const px = img.data;
    for (let y = 1; y < rows - 1; y++) for (let x = 1, i = y * cols + 1; x < cols - 1; x++, i++) {
      const shade = (cur[i - 1] - cur[i + 1]) * 0.55 + (cur[i - cols] - cur[i + cols]) * 0.8;
      const p = i * 4;
      if (shade > 0) { px[p] = 247; px[p + 1] = 214; px[p + 2] = 160; px[p + 3] = Math.min(120, shade * 72); }
      else { px[p] = 4; px[p + 1] = 6; px[p + 2] = 14; px[p + 3] = Math.min(140, -shade * 80); }
    }
    octx.putImageData(img, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(off, 1, 1, cols - 2, rows - 2, 0, 0, (cols - 2) * CELL, (rows - 2) * CELL);
  };
  const loop = now => {
    raf = 0;
    if (!visible || document.hidden) return;
    if (!document.documentElement.classList.contains('is-intro') && now - lastAmbient > 2400) {
      lastAmbient = now; drop(Math.random() * W, Math.random() * H, 4, 2.6);
    }
    const e = step(); render();
    calm = e < 0.002 ? calm + 1 : 0;
    if (calm < 90) raf = requestAnimationFrame(loop);
    else setTimeout(start, 1200);
  };
  const start = () => { if (!still && !raf && visible) raf = requestAnimationFrame(loop); };

  layout();
  if (!still) {
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 150); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(hero);
    document.addEventListener('visibilitychange', start);
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (lx !== null) {
        const d = Math.hypot(x - lx, y - ly), n = Math.min(8, Math.ceil(d / (CELL * 2)));
        for (let k = 1; k <= n; k++) drop(lx + (x - lx) * k / n, ly + (y - ly) * k / n, 3, Math.min(2.2, 0.6 + d * 0.03));
      }
      lx = x; ly = y;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { lx = ly = null; });
    hero.addEventListener('pointerdown', e => {
      const r = hero.getBoundingClientRect();
      drop(e.clientX - r.left, e.clientY - r.top, 7, 9);
      if (!e.target.closest('a, button')) SFX.play('water', 0.5, 0.9 + Math.random() * 0.2);
    });
    start();
  }
}

/* Illustrated Ian: eyes follow the pointer */
const avatars = [...document.querySelectorAll('.avatar')];
if (avatars.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  addEventListener('pointermove', e => {
    avatars.forEach(svg => {
      const r = svg.getBoundingClientRect();
      if (!r.width) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * 0.45);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 300);
      const pupils = svg.querySelector('.avatar-pupils');
      if (pupils) pupils.style.transform = `translate(${(dx / d) * 3.2 * k}px, ${(dy / d) * 2 * k}px)`;
    });
  }, { passive: true });
}

/* Jelly scroll: grids lean into the scroll and wobble back into place when it stops */
const jellies = [...document.querySelectorAll('[data-jelly]')];
if (jellies.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let lastY = scrollY, skew = 0, vel = 0, raf = 0;
  const frame = () => {
    const y = scrollY, speed = y - lastY; lastY = y;
    const target = Math.max(-7, Math.min(7, speed * 0.16));
    vel += (target - skew) * 0.14; vel *= 0.72; skew += vel;   // a spring, so it overshoots a little and settles
    const s = Math.abs(skew) < 0.01 ? 0 : skew;
    jellies.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      el.style.setProperty('--jelly-skew', `${s.toFixed(3)}deg`);
      el.style.setProperty('--jelly-scale', (1 + Math.abs(s) * 0.012).toFixed(4));
    });
    raf = (Math.abs(skew) > 0.01 || Math.abs(vel) > 0.01 || speed) ? requestAnimationFrame(frame) : 0;
  };
  addEventListener('scroll', () => { if (!raf) { lastY = lastY || scrollY; raf = requestAnimationFrame(frame); } }, { passive: true });
}

/* Toolbox: press drop and the chips fall with real physics. Grab and throw them; put them back after. */
const toybox = document.querySelector('[data-toybox]');
if (toybox) {
  const dropBtn = toybox.querySelector('.toy-drop');
  const resetBtn = toybox.querySelector('.toy-reset');
  const hint = toybox.querySelector('.toy-hint');
  const toyEls = [...toybox.querySelectorAll('.toy')];
  toybox.dataset.grab = 'Drop ↓';
  const libSrc = (document.querySelector('script[src*="site.js"]') || {}).src.replace(/site\.js.*$/, 'vendor/matter.min.js');
  let M = null, engine = null, walls = [], items = [], raf = 0, visible = true, drag = null, lastT = 0;
  const loadLib = () => window.Matter ? Promise.resolve(window.Matter) : new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = libSrc; s.onload = () => res(window.Matter); s.onerror = rej; document.head.appendChild(s);
  });
  const buildWalls = () => {
    const { Bodies, Composite } = M;
    if (walls.length) Composite.remove(engine.world, walls);
    const w = toybox.clientWidth, h = toybox.clientHeight, t = 200;
    walls = [
      Bodies.rectangle(w / 2, h + t / 2, w + t * 2, t, { isStatic: true, friction: 0.8 }),
      Bodies.rectangle(-t / 2, h / 2, t, h * 4, { isStatic: true }),
      Bodies.rectangle(w + t / 2, h / 2, t, h * 4, { isStatic: true }),
      Bodies.rectangle(w / 2, -t / 2 - h, w + t * 2, t, { isStatic: true }),
    ];
    Composite.add(engine.world, walls);
  };
  const sync = () => {
    for (const it of items) {
      const { x, y } = it.body.position;
      it.el.style.transform = `translate3d(${x - it.w / 2}px, ${y - it.h / 2}px, 0) rotate(${it.body.angle}rad)`;
    }
  };
  const loop = t => {
    raf = 0;
    if (!engine || !visible) return;
    const dt = Math.min(1000 / 30, lastT ? t - lastT : 1000 / 60); lastT = t;
    M.Engine.update(engine, dt);
    sync();
    raf = requestAnimationFrame(loop);
  };
  const run = () => { if (!raf && engine && visible) { lastT = 0; raf = requestAnimationFrame(loop); } };

  const drop = async () => {
    toybox.classList.add('is-loading');
    try { M = await loadLib(); } catch (e) { toybox.classList.remove('is-loading'); return; }
    const { Engine, Bodies, Composite, Body, Events } = M;
    const box = toybox.getBoundingClientRect();
    const start = toyEls.map(el => { const r = el.getBoundingClientRect(); return { el, x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, w: r.width, h: r.height }; });
    engine = Engine.create({ gravity: { y: 1.1 } });
    buildWalls();
    items = start.map(s => {
      const round = s.el.dataset.shape === 'circle';
      const opts = { restitution: 0.45, friction: 0.25, frictionAir: 0.012, density: 0.002 };
      const body = round ? Bodies.circle(s.x, s.y, s.w / 2, opts) : Bodies.rectangle(s.x, s.y, s.w, s.h, { ...opts, chamfer: { radius: s.h / 2 - 1 } });
      Body.setVelocity(body, { x: (Math.random() - 0.5) * 4, y: -2 - Math.random() * 3 });
      Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.12);
      s.el.style.width = `${s.w}px`; s.el.style.height = `${s.h}px`;
      return { ...s, body };
    });
    Composite.add(engine.world, items.map(i => i.body));
    Events.on(engine, 'collisionStart', ev => {
      for (const p of ev.pairs) {
        const a = p.bodyA, b = p.bodyB;
        const hit = Math.hypot(a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y);
        if (hit > 2.2) SFX.play('bump', Math.min(0.5, hit * 0.05), 0.85 + Math.random() * 0.35, 55);
      }
    });
    toybox.classList.add('is-live'); toybox.classList.remove('is-loading');
    toybox.removeAttribute('data-grab'); toyEls.forEach(el => { el.dataset.grab = 'Grab'; });
    sync();
    dropBtn.hidden = true; resetBtn.hidden = false; if (hint) hint.textContent = 'Grab one and throw it.';
    SFX.play('fall', 0.4);
    run();
  };
  const reset = () => {
    cancelAnimationFrame(raf); raf = 0;
    if (engine) { M.Composite.clear(engine.world, false); M.Engine.clear(engine); }
    engine = null; items = []; walls = []; drag = null;
    toybox.classList.remove('is-live');
    toybox.dataset.grab = 'Drop ↓'; toyEls.forEach(el => el.removeAttribute('data-grab'));
    toyEls.forEach((el, i) => { el.style.cssText = 'opacity:0;transform:translateY(-24px) scale(.9)'; setTimeout(() => { el.style.cssText = ''; }, 30 + i * 25); });
    dropBtn.hidden = false; resetBtn.hidden = true; if (hint) hint.textContent = 'Then grab one and throw it.';
  };
  dropBtn.addEventListener('click', drop);
  resetBtn.addEventListener('click', () => { SFX.play('press', 0.3); reset(); });
  // A click anywhere in the box (not on a button) also drops them
  toybox.addEventListener('click', e => { if (!engine && !e.target.closest('button') && !toybox.classList.contains('is-loading')) drop(); });

  // Grab and throw: a spring joins the pointer to the chip, so letting go keeps its speed
  const local = e => { const r = toybox.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  toybox.addEventListener('pointerdown', e => {
    if (!engine) return;
    const el = e.target.closest('.toy'); if (!el) return;
    const it = items.find(i => i.el === el); if (!it) return;
    e.preventDefault();
    const p = local(e);
    const { body } = it;
    // pointB is the grab point's offset from the chip's centre; Matter turns it with the chip from here on
    drag = { it, id: e.pointerId, con: M.Constraint.create({ pointA: p, bodyB: body, pointB: { x: p.x - body.position.x, y: p.y - body.position.y }, stiffness: 0.12, damping: 0.08, length: 0 }) };
    M.Composite.add(engine.world, drag.con);
    el.setPointerCapture(e.pointerId);
    SFX.play('grab', 0.35);
    run();
  });
  toybox.addEventListener('pointermove', e => { if (drag && e.pointerId === drag.id) drag.con.pointA = local(e); });
  const release = e => {
    if (!drag || e.pointerId !== drag.id) return;
    M.Composite.remove(engine.world, drag.con);
    const v = drag.it.body.velocity;
    if (Math.hypot(v.x, v.y) > 6) SFX.play('throw', 0.35);
    drag = null;
  };
  toybox.addEventListener('pointerup', release);
  toybox.addEventListener('pointercancel', release);

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; run(); }).observe(toybox);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (engine) buildWalls(); }, 150); });
}
