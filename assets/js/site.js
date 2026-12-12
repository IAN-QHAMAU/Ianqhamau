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

/* Custom cursor: amber dot + trailing ring, grows over links, "View" over project cards */
const cursor = document.querySelector('.cursor');
const fine = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
if (cursor && fine.matches) {
  document.documentElement.classList.add('has-cursor');
  const dot = cursor.querySelector('.cursor-dot');
  const ring = cursor.querySelector('.cursor-ring');
  const label = cursor.querySelector('.cursor-label');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener('pointermove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    cursor.classList.remove('is-hidden');
  }, { passive: true });
  document.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
  addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  const loop = () => {
    rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    requestAnimationFrame(loop);
  };
  loop();
  document.addEventListener('pointerover', e => {
    const view = e.target.closest('[data-cursor]');
    const text = e.target.closest('input, textarea');
    const link = e.target.closest('a, button, summary, label, [role="button"]');
    cursor.classList.toggle('is-view', !!view);
    cursor.classList.toggle('is-text', !view && !!text);
    cursor.classList.toggle('is-link', !view && !text && !!link);
    label.textContent = view ? view.dataset.cursor : '';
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
