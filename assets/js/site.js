/* Ian Kamau: site behaviour. No dependencies. */
document.documentElement.classList.add('js');

/* Sound: small CC0 clips from the UI SFX library (uisfx, public domain). They load on the first tap or key,
   because browsers block audio before that. The speaker button in the header mutes them and remembers it. */
const SFX = (() => {
  const src = (document.currentScript && document.currentScript.getAttribute('src')) || 'assets/js/site.js';
  const base = src.replace(/js\/site\.js.*$/, 'sfx/');
  const names = ['hover', 'press', 'select', 'toggle-on', 'toggle-off', 'bump', 'grab', 'throw', 'fall', 'send', 'success', 'error'];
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

/* Enquiry form: sends through /api/enquiry, then shows the thank-you page; falls back to the visitor's mail app */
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
        // Hand the details to the thank-you page in this tab's session storage (never in the URL)
        try { sessionStorage.setItem('ik-enquiry', JSON.stringify({ name: data.name, email: data.email, needs: data.needs, message: data.message })); } catch (err) {}
        form.reset();
        say('Sent. Taking you to the confirmation…', 'ok');
        setTimeout(() => { window.location.href = 'thanks.html'; }, 500);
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

/* Thank-you page: show the visitor what they just sent */
const thanksCard = document.querySelector('.thanks-card');
if (thanksCard) {
  let d = null;
  try { d = JSON.parse(sessionStorage.getItem('ik-enquiry') || 'null'); } catch (e) {}
  if (d) {
    const first = (d.name || '').split(' ')[0];
    if (first) thanksCard.querySelector('[data-t-name]').textContent = `, ${first}`;
    if (d.email) thanksCard.querySelector('[data-t-email]').textContent = d.email;
    const box = thanksCard.querySelector('[data-t-summary]');
    const needs = thanksCard.querySelector('[data-t-needs]');
    (d.needs || []).forEach(n => { const s = document.createElement('span'); s.className = 'thanks-chip'; s.textContent = n; needs.appendChild(s); });
    if (!(d.needs || []).length) needs.remove();
    const msg = (d.message || '').trim();
    thanksCard.querySelector('[data-t-message]').textContent = msg.length > 320 ? msg.slice(0, 320).trimEnd() + '…' : msg;
    box.hidden = !msg && !(d.needs || []).length;
  }
}

/* App: register the service worker (offline support) and offer an install button where the browser allows it */
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
const installBtn = document.querySelector('.install-btn');
let installPrompt = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installPrompt = e;
  if (installBtn) installBtn.hidden = false;
});
if (installBtn) installBtn.addEventListener('click', async () => {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice.catch(() => {});
  installPrompt = null;
  installBtn.hidden = true;
});
addEventListener('appinstalled', () => { if (installBtn) installBtn.hidden = true; });
