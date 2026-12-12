/* Ian Kamau: site behaviour. No dependencies. */
document.documentElement.classList.add('js');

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
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => el.classList.add('in'));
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
  const say = (msg, kind) => { status.textContent = msg; status.className = `form-note${kind ? ` is-${kind}` : ''}`; };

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

/* Firefly cursor: a glowing ember that sheds sparks as it moves, bursts on click, labels project cards */
const cursor = document.querySelector('.cursor');
const fine = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
if (cursor && fine.matches) {
  document.documentElement.classList.add('has-cursor');
  const fly = cursor.querySelector('.cursor-fly');
  const label = cursor.querySelector('.cursor-label');
  const canvas = cursor.querySelector('.cursor-trail');
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const size = () => { canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);

  const heroEl = document.querySelector('.hero');
  const inHero = t => !!(heroEl && t && heroEl.contains(t));
  let x = -100, y = -100, fx = x, fy = y, lx = x, ly = y, running = false;
  const sparks = [];
  const COLORS = ['255,236,200', '246,201,138', '240,177,100', '228,140,78'];
  const spawn = (px, py, n, speed, up) => {
    for (let i = 0; i < n && sparks.length < 90; i++) {
      const a = Math.random() * Math.PI * 2, v = (0.2 + Math.random()) * speed;
      sparks.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, r: 0.8 + Math.random() * 1.8,
        life: 1, decay: 0.012 + Math.random() * 0.02, c: COLORS[(Math.random() * COLORS.length) | 0], w: Math.random() * 6.28 });
    }
    if (!running) { running = true; requestAnimationFrame(tick); }
  };
  const tick = () => {
    fx += (x - fx) * 0.35; fy += (y - fy) * 0.35;
    fly.style.transform = label.style.transform = `translate3d(${fx}px, ${fy}px, 0)`;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.w += 0.08; s.x += s.vx + Math.sin(s.w) * 0.25; s.y += s.vy; s.vx *= 0.96; s.vy = s.vy * 0.96 - 0.012; s.life -= s.decay;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
      g.addColorStop(0, `rgba(${s.c},${s.life})`); g.addColorStop(1, `rgba(${s.c},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 4, 0, 6.283); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    const settling = Math.abs(x - fx) + Math.abs(y - fy) > 0.3;
    if (sparks.length || settling) requestAnimationFrame(tick); else running = false;
  };

  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    cursor.classList.remove('is-hidden');
    const d = Math.hypot(x - lx, y - ly);
    if (d > 6) { if (!inHero(e.target)) spawn(x, y, Math.min(3, 1 + (d / 30) | 0), 0.5, 0.25); lx = x; ly = y; }
    if (!running) { running = true; requestAnimationFrame(tick); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
  addEventListener('pointerdown', e => { cursor.classList.add('is-down'); if (!inHero(e.target)) spawn(x, y, 16, 2.6, 0.4); });
  addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.addEventListener('pointerover', e => {
    const view = e.target.closest('[data-cursor]');
    const text = e.target.closest('input, textarea, select');
    const link = e.target.closest('a, button, summary, label, [role="button"]');
    const wasLink = cursor.classList.contains('is-link');
    cursor.classList.toggle('is-view', !!view);
    cursor.classList.toggle('is-text', !!text);
    cursor.classList.toggle('is-link', !text && !!(link || view));
    if (view) label.textContent = `${view.dataset.cursor} →`;
    if (!wasLink && cursor.classList.contains('is-link')) spawn(x, y, 6, 1.2, 0.3);
  });
}

/* Hero ripples: the pointer sends rings across a faint dot field, like rain on dark water */
const rippleCanvas = document.querySelector('.hero-ripples');
if (rippleCanvas) {
  const hero = rippleCanvas.parentElement;
  const ctx = rippleCanvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const GAP = 30, SPEED = 0.32, WIDTH = 46;
  let W = 0, H = 0, dots = [], ripples = [], visible = true, raf = 0, lastSpawn = 0, lastAmbient = 0, px = -1e4, py = -1e4;

  const layout = () => {
    const r = hero.getBoundingClientRect();
    W = r.width; H = r.height;
    rippleCanvas.width = W * dpr; rippleCanvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dots = [];
    const ox = (W % GAP) / 2, oy = (H % GAP) / 2;
    for (let y = oy; y <= H; y += GAP) for (let x = ox; x <= W; x += GAP) dots.push(x, y);
    if (still || !raf) draw(performance.now());
  };
  const add = (x, y, strength) => {
    ripples.push({ x, y, t: performance.now(), s: strength });
    if (ripples.length > 14) ripples.shift();
    start();
  };
  const draw = now => {
    ctx.clearRect(0, 0, W, H);
    ripples = ripples.filter(r => Math.max(0, now - r.t) * SPEED < Math.hypot(W, H) * 0.75);
    // rings
    for (const r of ripples) {
      const age = Math.max(0, now - r.t), rad = age * SPEED, a = Math.max(0, 1 - age / 2600) * 0.32 * r.s;
      if (a <= 0.01) continue;
      ctx.strokeStyle = `rgba(240,177,100,${a})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, 6.283); ctx.stroke();
      if (rad > 26) { ctx.strokeStyle = `rgba(243,236,220,${a * 0.45})`; ctx.beginPath(); ctx.arc(r.x, r.y, rad - 22, 0, 6.283); ctx.stroke(); }
    }
    // dots, pushed outward as a wave front passes
    for (let i = 0; i < dots.length; i += 2) {
      let x = dots[i], y = dots[i + 1], lift = 0;
      for (const r of ripples) {
        const dx = x - r.x, dy = y - r.y, d = Math.hypot(dx, dy) || 1;
        const age = Math.max(0, now - r.t), k = (d - age * SPEED) / WIDTH;
        if (k < -3 || k > 3) continue;
        const amp = Math.exp(-k * k) * Math.max(0, 1 - age / 2600) * r.s;
        const push = Math.sin(k * 2.4) * 9 * amp;
        x += (dx / d) * push; y += (dy / d) * push; lift += amp;
      }
      const near = Math.max(0, 1 - Math.hypot(x - px, y - py) / 140);
      const alpha = Math.min(0.8, 0.06 + lift * 0.45 + near * 0.22);
      ctx.fillStyle = lift > 0.08 ? `rgba(246,201,138,${alpha})` : `rgba(243,236,220,${alpha})`;
      const sz = 2 + Math.min(2.8, lift * 2.4); ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }
  };
  const loop = now => {
    raf = 0;
    if (!visible || document.hidden) return;
    if (now - lastAmbient > 2800) { lastAmbient = now; add(Math.random() * W, Math.random() * H, 0.55); }
    draw(now);
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!still && !raf && visible) raf = requestAnimationFrame(loop); };

  layout();
  addEventListener('resize', layout);
  if (!still) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(hero);
    document.addEventListener('visibilitychange', start);
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      px = e.clientX - r.left; py = e.clientY - r.top;
      const now = performance.now();
      if (now - lastSpawn > 240) { lastSpawn = now; add(px, py, 0.6); }
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { px = py = -1e4; });
    hero.addEventListener('pointerdown', e => {
      const r = hero.getBoundingClientRect();
      add(e.clientX - r.left, e.clientY - r.top, 1.6);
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
