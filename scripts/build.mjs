/**
 * Builds every HTML page from data/site.mjs.
 * Run: npm run pages   (no dependencies, plain Node 18+)
 * Output is committed, so the site deploys as static files with no build step.
 */
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { profile, projects, lab, analyses, services, process, credentials, faq, aboutText } from '../data/site.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MARK = `<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="mk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6C98A"/><stop offset="1" stop-color="#E48C4E"/></linearGradient></defs><circle cx="20" cy="20" r="19" fill="url(#mk)"/><circle cx="20" cy="20" r="15.5" fill="none" stroke="#1A1308" stroke-opacity=".18"/><text x="19.2" y="26.5" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-weight="600" font-size="19" letter-spacing="-.5" fill="#1A1308">ik</text><circle cx="29" cy="11" r="2.2" fill="#0F1322"/></svg>`;
const AVATAR = readFileSync(join(ROOT, 'src', 'avatar.svg'), 'utf8').trim();
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const host = url => url ? url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : '';
const ext = 'target="_blank" rel="noopener noreferrer"';
const CATS = { web: 'Websites', systems: 'Systems & tools', ai: 'AI & data' };

const ICONS = {
  design: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><circle cx="12" cy="12" r="2.6"/><path d="M12 3v6.4M12 14.6V21M4 7.5l5.7 3.2M14.3 13.3L20 16.5"/></svg>',
  web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/></svg>',
  systems: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><ellipse cx="12" cy="6" rx="7" ry="2.6"/><path d="M5 6v6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6M5 12v6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-6"/></svg>',
  ai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6"/></svg>',
};

/* ------------------------------------------------------------ layout */

// A short fingerprint of the CSS and JS: changes whenever they change, so browsers fetch the new files
const VER = createHash('sha1').update(readFileSync(join(ROOT, 'assets/css/site.css'))).update(readFileSync(join(ROOT, 'assets/js/site.js'))).digest('hex').slice(0, 8);

function layout({ title, description, depth = 0, body, path = '', intro = false, noindex = false }) {
  const r = depth ? '../'.repeat(depth) : '';
  const fullTitle = title ? `${title} - ${profile.name}` : `${profile.name} - Designer, developer and data scientist, Nairobi`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${esc(profile.name)}">${noindex ? '\n<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="#0F1322">
<link rel="canonical" href="${profile.siteUrl}/${path}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${profile.siteUrl}/assets/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/assets/img/icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Ian Kamau">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;1,9..144,400&family=Inter+Tight:wght@500;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${r}assets/css/site.css?v=${VER}">
${intro ? `<script>(function(d){d.classList.add('js');try{if(!sessionStorage.getItem('ik-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('is-intro')}catch(e){}})(document.documentElement)</script>` : ''}
</head>
<body>
${intro ? `<div class="intro" aria-hidden="true">
  <div class="intro-inner">
    <svg class="intro-mark" viewBox="0 0 120 120"><defs><linearGradient id="mki" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6C98A"/><stop offset="1" stop-color="#E48C4E"/></linearGradient></defs>
      <circle class="im-fill" cx="60" cy="60" r="56" fill="url(#mki)"/>
      <circle class="im-ring" cx="60" cy="60" r="56" fill="none" stroke="#F0B164" stroke-width="2.5" pathLength="1"/>
      <circle class="im-ring2" cx="60" cy="60" r="46" fill="none" stroke="#1A1308" stroke-opacity=".2" stroke-width="1.5" pathLength="1"/>
      <text class="im-ik" x="57.5" y="79" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-style="italic" font-weight="600" font-size="56" letter-spacing="-1.5" fill="#1A1308">ik</text>
      <circle class="im-dot" cx="87" cy="33" r="6.5" fill="#0F1322"/>
    </svg>
    <p class="intro-name"><span>Ian Kamau</span><span class="intro-role">Designer &amp; Developer</span></p>
  </div>
</div>
` : ''}<a class="skip" href="#main">Skip to content</a>
<div class="cursor is-hidden" aria-hidden="true"><span class="cur-ring"><i></i></span><span class="cur-dot"></span><span class="cur-tag"></span></div>
${header(r)}
<main id="main">
${body}
</main>
${footer(r)}
<script src="${r}assets/js/site.js?v=${VER}" defer></script>
</body>
</html>
`;
}

function header(r) {
  const home = r || './';
  return `<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${home}" aria-label="${esc(profile.name)}, home">
      <span class="brand-mark">${MARK}</span>
      <span class="brand-name">${esc(profile.name)}</span>
      <span class="brand-role">${esc(profile.role)}</span>
    </a>
    <button class="sound-btn" type="button" aria-pressed="true" aria-label="Sound effects on" title="Sound effects"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path class="sw sw1" d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path class="sw sw2" d="M18.2 6.8a7.4 7.4 0 0 1 0 10.4"/><path class="sx" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button>
    <button class="menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav"><span></span></button>
    <nav class="nav" id="nav" aria-label="Main">
      <ul class="nav-list">
        <li><a class="nav-link" href="${home}#work">Work</a></li>
        <li><a class="nav-link" href="${home}#services">Services</a></li>
        <li><a class="nav-link" href="${home}#about">About</a></li>
        <li><a class="nav-link" href="${home}#faq">FAQ</a></li>
      </ul>
      <a class="btn btn-accent btn-sm" href="${home}#contact">Start a project <span class="arrow" aria-hidden="true">→</span></a>
    </nav>
  </div>
</header>`;
}

function footer(r) {
  const home = r || './';
  return `<footer class="site-footer">
  <div class="wrap footer-grid">
    <div>
      <a class="brand" href="${home}"><span class="brand-mark">${MARK}</span><span class="brand-name">${esc(profile.name)}</span></a>
      <p class="small" style="margin-top:.75rem">© 2026 · ${esc(profile.location)}</p>
      <button class="install-btn" type="button" hidden><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>Install the app</button>
    </div>
    <nav class="footer-links" aria-label="Elsewhere">
      <a href="mailto:${profile.email}">${profile.email}</a>
      <a href="${profile.tel}">${profile.phone}</a>
      <a href="${profile.whatsapp}" ${ext}>WhatsApp</a>
      <a href="${profile.linkedin}" ${ext}>LinkedIn</a>
      <a href="${profile.github}" ${ext}>GitHub</a>
    </nav>
  </div>
</footer>`;
}

/* ------------------------------------------------------------ pieces */

function media(p, r, { badge = true } = {}) {
  const inner = p.cover
    ? `<div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>${esc(host(p.live) || host(p.code))}</span></div><img src="${r}assets/img/${p.cover}" alt="${esc(p.title)} interface" loading="lazy" decoding="async" width="1400" height="800"></div>`
    : `<div class="type-cover" role="img" aria-label="${esc(p.title)}"><span>${esc(p.type)}</span><strong>${esc(p.title)}</strong><span>${esc(p.stack.slice(0, 3).join(' · '))}</span></div>`;
  return `<div class="work-media" style="--tint:${p.tint}">${badge ? `<span class="work-badge">${esc(CATS[p.category])}</span>` : ''}${inner}</div>`;
}

function workCard(p) {
  return `<a class="work-card reveal" href="work/${p.id}.html" data-category="${p.category}" data-cursor="View">
  ${media(p, '')}
  <div class="work-body">
    <div class="work-meta"><span class="eyebrow">${esc(p.type)}</span><span class="eyebrow">${p.year}</span></div>
    <h3 class="h3">${esc(p.title)}</h3>
    <p class="body">${esc(p.tagline)}</p>
    <div class="work-foot">
      <span class="small">${esc(p.outcomes[0][0])} · ${esc(p.outcomes[0][1])}</span>
      <span class="cta">Case study <span class="arrow" aria-hidden="true">→</span></span>
    </div>
  </div>
</a>`;
}

/* ------------------------------------------------------------ home */

function home() {
  const counts = Object.fromEntries(Object.keys(CATS).map(k => [k, projects.filter(p => p.category === k).length]));
  const print = (src, alt, cap, n, cls = '', pos = '50% 30%') =>
    `<figure class="print ${cls}"><div class="print-img"><img src="assets/img/${src}" alt="${esc(alt)}" decoding="async" style="object-position:${pos}"></div><figcaption class="print-cap"><span>${esc(cap)}</span><span class="n">${n}</span></figcaption></figure>`;

  const body = `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1 class="display reveal" style="--d:0ms">I build websites and systems <span class="hl">that do real work.</span></h1>
      <p class="lead reveal" style="--d:140ms">I design it. I build it. I measure what it does.</p>
      <div class="btn-row reveal" style="--d:260ms">
        <a class="btn btn-accent" href="#contact">Start a project <span class="arrow" aria-hidden="true">→</span></a>
        <a class="btn btn-ghost" href="#work">See the work</a>
      </div>
      <div class="hero-proof reveal" style="--d:360ms">
        <span><strong>3 client sites</strong> live</span><span class="sep" aria-hidden="true"></span>
        <span><strong>M-Pesa and card</strong> payments</span><span class="sep" aria-hidden="true"></span>
        <span><strong>Data Science</strong> at UoN</span>
      </div>
    </div>
    <div class="portrait reveal" style="--d:180ms">
      <figure class="print plain"><div class="print-img"><img src="assets/img/ian-portrait.webp" alt="Portrait of Ian Kamau" width="1300" height="1529" fetchpriority="high" style="object-position:50% 18%"></div><figcaption class="print-cap"><span>Ian Kamau, Nairobi</span><span class="n" data-clock></span></figcaption></figure>
      <a class="hello" href="#contact"><span class="hello-face">${AVATAR}</span><span class="hello-text"><strong>Habari, I\u2019m Ian.</strong><span>Tell me what you\u2019re building.</span></span></a>
    </div>
  </div>
</section>

<div class="strip">
  <div class="wrap strip-inner">
    <span class="eyebrow">Live now</span>
    <div class="strip-items">
      ${projects.filter(p => p.live && p.id !== 'mifugo-ai').map(p => `<a href="${p.live}" ${ext}>${esc(p.title)}<span>${/Client/.test(p.type) ? 'client' : 'live'}</span></a>`).join('\n      ')}
    </div>
  </div>
</div>

<section class="section" id="work">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Selected work</p>
        <h2 class="h2 reveal">Projects</h2>
      </div>
      <div>
        <p class="body reveal" style="margin-bottom:1.5rem">Client sites, products and experiments I designed and built. Filter by the kind of work you need.</p>
        <div class="filter" role="group" aria-label="Filter projects">
          <button class="chip" type="button" data-filter="all" aria-pressed="true">All<span class="count">${projects.length}</span></button>
          ${Object.entries(CATS).map(([k, v]) => `<button class="chip" type="button" data-filter="${k}" aria-pressed="false">${v}<span class="count">${counts[k]}</span></button>`).join('\n          ')}
        </div>
      </div>
    </div>
    <div class="work-grid">
      ${projects.map(workCard).join('\n      ')}
    </div>
  </div>
</section>

<section class="section" id="services" style="padding-top:0">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">What I do</p>
        <h2 class="h2 reveal">Four kinds of work</h2>
      </div>
      <p class="body reveal">Most projects are one of these, or a mix: design first, then build. You don’t need a technical brief. Describe the problem and we work out the right tool together.</p>
    </div>
    <div class="services">
      ${services.map((s, i) => `<article class="service reveal">
        <span class="service-icon" aria-hidden="true">${ICONS[['design', 'web', 'systems', 'ai'][i]]}</span>
        <h3 class="h3">${esc(s.title)}</h3>
        <p class="body">${esc(s.text)}</p>
        <ul class="service-list">${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="service-proof"><span class="eyebrow">See</span>${s.proof.map(([t, h]) => `<a class="link" href="${h.replace('index.html', '')}">${esc(t)}</a>`).join('')}</div>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section" id="toolbox" style="padding-top:0">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Toolbox</p>
        <h2 class="h2 reveal">What I build with</h2>
      </div>
      <p class="body reveal">The languages, services and platforms behind the work. They stay neat until you drop them. Then you can throw them around.</p>
    </div>
    <div class="toybox reveal" data-toybox>
      <div class="toys">
        <span class="toy " data-shape="pill">Python</span>
        <span class="toy dark" data-shape="pill">Next.js</span>
        <span class="toy " data-shape="pill">TypeScript</span>
        <span class="toy outline" data-shape="pill">Supabase</span>
        <span class="toy amber" data-shape="pill">M-Pesa</span>
        <span class="toy " data-shape="pill">PostgreSQL</span>
        <span class="toy outline" data-shape="pill">Paystack</span>
        <span class="toy dark" data-shape="pill">React</span>
        <span class="toy " data-shape="pill">Pandas</span>
        <span class="toy outline" data-shape="pill">scikit-learn</span>
        <span class="toy " data-shape="pill">Figma</span>
        <span class="toy dark" data-shape="pill">Vercel</span>
        <span class="toy amber" data-shape="pill">SQL</span>
        <span class="toy outline" data-shape="pill">Qiskit</span>
        <span class="toy toy-round" data-shape="circle">R</span>
        <span class="toy " data-shape="pill">Ollama</span>
        <span class="toy dark" data-shape="pill">Gemma</span>
        <span class="toy toy-mark" data-shape="circle">${MARK.replace(/"mk"/, '"mkt"').replace("url(#mk)", "url(#mkt)")}</span>
      </div>
      <div class="toybox-bar">
        <button class="btn btn-accent btn-sm toy-drop" type="button">Drop them <span aria-hidden="true">↓</span></button>
        <button class="btn btn-ghost btn-sm toy-reset" type="button" hidden>Put them back</button>
        <span class="toy-hint">Then grab one and throw it.</span>
      </div>
    </div>
  </div>
</section>

<section class="section" id="about" style="padding-top:0">
  <div class="wrap">
    <div class="about">
      <div class="about-visual reveal">
        <div class="illus"><img src="assets/img/illus/desk.svg" alt="Illustration of Ian working at a desk by a window, Nairobi skyline at dusk outside" loading="lazy" width="1000" height="1250"></div>
        ${print('ian-speaking.webp', 'Ian speaking in a lecture hall', 'Speaking, lecture hall', '02', 'about-feature', '50% 22%')}
      </div>
      <div class="about-copy">
        <p class="eyebrow" style="margin-bottom:1.5rem">About</p>
        <p class="about-text reveal">${esc(aboutText)}</p>
        <dl class="creds reveal">
          ${credentials.map(([k, v]) => `<div class="cred"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n          ')}
        </dl>
        <div class="about-prints reveal">
          ${print('ian-campus.webp', 'Ian on campus at the University of Nairobi', 'On campus, UoN', '01', '', '45% 30%')}
          ${print('quantumke.webp', 'Ian at a QuantumKE event in Nairobi', 'QuantumKE', '03', '', '62% 40%')}
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section" id="process" style="padding-top:0">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Working together</p>
        <h2 class="h2 reveal">How a project runs</h2>
      </div>
      <p class="body reveal">Four steps, and you see the work at each one.</p>
    </div>
    <ol class="process">
      ${process.map(([t, d], i) => `<li class="step reveal"><span class="step-n">0${i + 1}</span><h3 class="h3">${esc(t)}</h3><p class="body">${esc(d)}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="section" id="data" style="padding-top:0">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Also built</p>
        <h2 class="h2 reveal">Experiments and analyses</h2>
      </div>
      <p class="body reveal">Smaller builds where I try out ideas, and data analyses that start with a question.</p>
    </div>
    <div class="mini-grid">
      ${lab.filter(l => l.id !== 'countdown').map(l => `<article class="mini reveal">
        <div class="mini-thumb"><img src="assets/img/${l.image}" alt="${esc(l.title)}" loading="lazy" decoding="async"></div>
        <span class="eyebrow">${esc(l.kind)}</span>
        <h3 class="h4">${esc(l.title)}</h3>
        <p class="body">${esc(l.facts[0])}.</p>
        <div class="mini-links">${l.live ? `<a class="link" href="${l.live}" ${ext}>Try it ↗</a>` : ''}${l.code ? `<a class="link" href="${l.code}" ${ext}>Code</a>` : ''}</div>
      </article>`).join('\n      ')}
      ${analyses.slice(0, 2).map(a => `<article class="mini reveal">
        <span class="eyebrow">Data analysis</span>
        <span class="stat">${esc(a.stat)}</span>
        <span class="small">${esc(a.statLabel)}</span>
        <h3 class="h4">${esc(a.title)}</h3>
        <p class="body">${esc(a.finding)}</p>
        <div class="mini-links"><a class="link" href="${a.live}" ${ext}>Read the report ↗</a><a class="link" href="${a.code}" ${ext}>Code</a></div>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section" id="faq" style="padding-top:0">
  <div class="wrap faq-wrap">
    <div>
      <p class="eyebrow" style="margin-bottom:1.1rem">FAQ</p>
      <h2 class="h2 reveal">Common questions</h2>
      <p class="body reveal" style="margin-top:1rem">Anything else, <a class="link" href="#contact">just ask</a>.</p>
    </div>
    <div class="faq reveal">
      ${faq.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q)}<span class="plus" aria-hidden="true"></span></summary><p>${esc(a)}</p></details>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section" id="contact" style="padding-top:0">
  <div class="wrap">
    <div class="scene reveal">
      <img src="assets/img/illus/rooftop.svg" alt="Illustration of Ian working on a laptop on a Nairobi rooftop at dusk" loading="lazy" width="1600" height="800">
      <div class="scene-copy">
        <p class="eyebrow accent" style="margin-bottom:.9rem">Contact</p>
        <h2 class="h2">Have a project in mind?</h2>
        <p>Send a few lines about what you need. I’ll reply with questions or a short plan.</p>
      </div>
    </div>
    <div class="contact">
      <div class="contact-copy">
        <h3 class="h3" style="margin-bottom:1.5rem">Reach me directly</h3>
        <div class="contact-direct">
          <a href="mailto:${profile.email}"><span class="k">Email</span><span>${profile.email}</span></a>
          <a href="${profile.tel}"><span class="k">Phone</span><span>${profile.phone}</span></a>
          <a href="${profile.whatsapp}" ${ext}><span class="k">WhatsApp</span><span>Message me ↗</span></a>
          <a href="${profile.linkedin}" ${ext}><span class="k">LinkedIn</span><span>ian-kamau-ai ↗</span></a>
          <a href="${profile.github}" ${ext}><span class="k">GitHub</span><span>IAN-QHAMAU ↗</span></a>
          <span><span class="k">Nairobi time</span><span data-clock></span></span>
        </div>
        ${print('ian-portrait.webp', 'Portrait of Ian Kamau', 'Talk soon', 'IK', 'plain contact-print', '50% 20%')}
      </div>
      <form class="form" id="enquiry" data-to="${profile.email}">
        <div class="form-row">
          <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" required></div>
          <div class="field"><label for="f-org">Organisation (optional)</label><input id="f-org" name="org" autocomplete="organization"></div>
        </div>
        <div class="form-row">
          <div class="field"><label for="f-email">Your email</label><input id="f-email" name="email" type="email" autocomplete="email" required></div>
          <div class="field"><label for="f-phone">Phone or WhatsApp (optional)</label><input id="f-phone" name="phone" type="tel" autocomplete="tel"></div>
        </div>
        <div class="hp" aria-hidden="true"><label for="f-website">Leave this empty</label><input id="f-website" name="website" tabindex="-1" autocomplete="off"></div>
        <fieldset class="field">
          <legend>What do you need?</legend>
          <div class="needs">
            ${['UI/UX design', 'A website', 'Online forms or admissions', 'Payments (M-Pesa)', 'A booking or records system', 'A dashboard', 'An AI feature', 'Not sure yet'].map((n, i) => `<input type="checkbox" id="n${i}" name="need" value="${esc(n)}"><label for="n${i}">${esc(n)}</label>`).join('')}
          </div>
        </fieldset>
        <div class="field"><label for="f-msg">Tell me about it</label><textarea id="f-msg" name="message" rows="5" required placeholder="For example: we take admissions on paper and track fees in a notebook. We’d like parents to apply and pay online."></textarea></div>
        <div class="form-foot">
          <p class="form-note" data-status>Goes straight to my inbox. Your details are only used to reply to you.</p>
          <button class="btn btn-accent" type="submit">Send <span class="arrow" aria-hidden="true">→</span></button>
        </div>
      </form>
    </div>
  </div>
</section>`;

  return layout({
    title: '',
    description: 'Ian Kamau is a designer, developer and data scientist in Nairobi who designs and builds websites, systems and AI tools for schools, organisations and small businesses.',
    body,
    intro: true,
  });
}

/* ------------------------------------------------------------ case study */

function caseStudy(p, i) {
  const next = projects[(i + 1) % projects.length];
  const r = '../';
  const sections = [
    ['problem', 'The problem', p.problem],
    ['approach', 'The approach', p.approach],
    ['build', 'What I built', p.build],
  ];
  const body = `
<section class="case-head">
  <div class="wrap">
    <nav class="crumbs eyebrow" aria-label="Breadcrumb"><a href="../#work">Work</a><span aria-hidden="true">/</span><span>${esc(p.title)}</span></nav>
    <h1 class="h1 reveal">${esc(p.title)}</h1>
    <p class="lead reveal">${esc(p.summary)}</p>
    <div class="btn-row reveal" style="margin-bottom:2.5rem">
      ${p.live ? `<a class="btn btn-accent" href="${p.live}" ${ext}>Visit live site <span class="arrow" aria-hidden="true">↗</span></a>` : ''}
      ${p.code ? `<a class="btn btn-ghost" href="${p.code}" ${ext}>View the code</a>` : ''}
    </div>
    <dl class="case-meta">
      <div><dt class="eyebrow">Type</dt><dd>${esc(p.type)}</dd></div>
      <div><dt class="eyebrow">Role</dt><dd>${esc(p.role)}</dd></div>
      <div><dt class="eyebrow">Year</dt><dd>${p.year}</dd></div>
      <div><dt class="eyebrow">Stack</dt><dd>${esc(p.stack.join(', '))}</dd></div>
    </dl>
    <div class="case-cover reveal">${media(p, r, { badge: false })}</div>
    <div class="outcomes">
      ${p.outcomes.map(([v, l]) => `<div class="outcome reveal"><div class="outcome-value">${esc(v)}</div><div class="outcome-label">${esc(l)}</div></div>`).join('\n      ')}
    </div>
    <div class="case-body">
      <nav class="case-toc" aria-label="On this page">
        ${[...sections, ['decisions', 'Key decisions']].map(([id, t], n) => `<a href="#${id}"><span>0${n + 1}</span>${t}</a>`).join('\n        ')}
      </nav>
      <div>
        ${sections.map(([id, t, txt], n) => `<section class="case-section" id="${id}">
          <p class="eyebrow">0${n + 1} — ${t}</p>
          <p>${esc(txt)}</p>
          ${n === 2 ? p.figures.map(([src, cap]) => `<figure class="figure"><div class="figure-img"><img src="${r}assets/img/${src}" alt="${esc(cap)}" loading="lazy" decoding="async"></div><figcaption>${esc(cap)}</figcaption></figure>`).join('') : ''}
        </section>`).join('\n        ')}
        <section class="case-section" id="decisions">
          <p class="eyebrow">04 — Key decisions</p>
          <ol class="decisions">${p.decisions.map(d => `<li>${esc(d)}</li>`).join('')}</ol>
        </section>
      </div>
    </div>
  </div>
</section>
<section class="wrap" style="display:grid;gap:1.25rem">
  <div class="case-cta">
    <div><p class="eyebrow">Need something like this?</p><h2 class="h3">Let’s talk about what you’re building.</h2></div>
    <a class="btn" href="../#contact">Start a project <span class="arrow" aria-hidden="true">→</span></a>
  </div>
  <a class="next-project" href="${next.id}.html">
    <div><p class="eyebrow" style="margin-bottom:.6rem">Next case study</p><h2 class="h2">${esc(next.title)}</h2><p class="body" style="margin-top:.5rem">${esc(next.tagline)}</p></div>
    <span class="btn btn-ghost">Read <span class="arrow" aria-hidden="true">→</span></span>
  </a>
</section>`;
  return layout({ title: p.title, description: p.summary, depth: 1, body, path: `work/${p.id}.html` });
}

function notFound() {
  return layout({
    title: 'Page not found',
    description: 'This page does not exist.',
    body: `<section class="wrap lost"><div><div class="lost-face">${AVATAR}</div><p class="eyebrow accent">404</p><h1 class="h1">This page doesn’t exist.</h1><p class="lead" style="margin-inline:auto">It may have moved. The work is still here.</p><div class="btn-row"><a class="btn btn-accent" href="/">Go home</a><a class="btn btn-ghost" href="/#work">See the work</a></div></div></section>`,
  });
}

function thanks() {
  return layout({
    title: 'Enquiry sent',
    description: 'Your enquiry has been sent to Ian Kamau.',
    path: 'thanks.html',
    noindex: true,
    body: `<section class="wrap thanks">
  <div class="thanks-card">
    <svg class="thanks-mark" viewBox="0 0 80 80" aria-hidden="true"><circle class="tm-ring" cx="40" cy="40" r="36" pathLength="1"/><path class="tm-check" d="M25 41.5l10 10 20-22" pathLength="1"/></svg>
    <p class="eyebrow accent">Enquiry sent</p>
    <h1 class="h1">Got it<span data-t-name></span>.</h1>
    <p class="lead">Your enquiry is in my inbox. I’ll reply to <strong data-t-email>the email you gave me</strong> soon.</p>
    <div class="thanks-summary" data-t-summary hidden>
      <p class="eyebrow">What you sent</p>
      <div class="thanks-needs" data-t-needs></div>
      <p class="thanks-msg" data-t-message></p>
    </div>
    <div class="thanks-next">
      <p class="eyebrow">What happens next</p>
      <ol>
        <li><span>01</span>I read your message properly.</li>
        <li><span>02</span>I reply with any questions, or a time for a short call.</li>
        <li><span>03</span>You get a simple written plan. No commitment until you’re happy with it.</li>
      </ol>
    </div>
    <div class="btn-row">
      <a class="btn btn-accent" href="./"><span class="arrow" aria-hidden="true">←</span> Back to the site</a>
      <a class="btn btn-ghost" href="./#work">See the work</a>
      <a class="btn btn-ghost" href="${profile.whatsapp}" ${ext}>WhatsApp me</a>
    </div>
  </div>
</section>`,
  });
}

function offline() {
  // Shown in place of any page, at any depth, so every link and file path must be absolute
  return absolute(layout({
    title: 'Offline',
    description: 'You are offline.',
    path: 'offline',
    noindex: true,
    body: `<section class="wrap lost"><div><div class="lost-face">${AVATAR}</div><p class="eyebrow accent">No connection</p><h1 class="h1">You’re offline.</h1><p class="lead" style="margin-inline:auto">This page hasn’t been saved on your device yet. Check your connection and try again. Pages you’ve already opened still work.</p><div class="btn-row"><a class="btn btn-accent" href="/">Go home</a><button class="btn btn-ghost" type="button" onclick="location.reload()">Try again</button></div></div></section>`,
  }));
}
const absolute = html => html.replace(/(href|src)="(?!https?:|\/|#|mailto:|tel:|data:)(\.\/)?/g, '$1="/');

const manifest = {
  name: 'Ian Kamau - Designer, developer and data scientist',
  short_name: 'Ian Kamau',
  description: 'Websites, systems and AI tools, designed and built in Nairobi.',
  id: '/',
  start_url: '/?source=app',
  scope: '/',
  display: 'standalone',
  background_color: '#0F1322',
  theme_color: '#0F1322',
  icons: [
    { src: '/assets/img/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/assets/img/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/assets/img/icons/maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
    { src: '/assets/img/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  shortcuts: [
    { name: 'Start a project', url: '/#contact', icons: [{ src: '/assets/img/icons/icon-192.png', sizes: '192x192' }] },
    { name: 'See the work', url: '/#work', icons: [{ src: '/assets/img/icons/icon-192.png', sizes: '192x192' }] },
  ],
};

// The service worker: pages try the network first and fall back to the saved copy (then the offline page);
// files are served from the device and refreshed in the background. The enquiry API is never cached.
const serviceWorker = (version, precache) => `/* Generated by scripts/build.mjs. Edit there, not here. */
const CACHE = 'ik-${version}';
const PRECACHE = ${JSON.stringify(precache, null, 2)};

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('ik-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const keep = (req, res) => {
  if (res && res.ok && !res.redirected && res.type !== 'opaqueredirect') caches.open(CACHE).then(c => c.put(req, res.clone()));
  return res;
};

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fonts = /fonts\\.(googleapis|gstatic)\\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !fonts) return;
  if (url.pathname.startsWith('/api/')) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => keep(req, res))
        .catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('/offline')))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(hit => {
      const fresh = fetch(req).then(res => keep(req, res)).catch(() => hit);
      return hit || fresh;
    })
  );
});
`;

/* ------------------------------------------------------------ write */

const out = (rel, html) => { const f = join(ROOT, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); console.log('wrote', rel); };
out('index.html', home());
projects.forEach((p, i) => out(`work/${p.id}.html`, caseStudy(p, i)));
out('404.html', notFound());
out('thanks.html', thanks());
out('offline.html', offline());
out('manifest.webmanifest', JSON.stringify(manifest, null, 2) + '\n');
{
  const precache = ['/', '/offline', `/assets/css/site.css?v=${VER}`, `/assets/js/site.js?v=${VER}`, '/favicon.svg', '/assets/img/ian-portrait.webp', '/assets/img/icons/icon-192.png'];
  const swVersion = createHash('sha1').update(VER).update(readFileSync(join(ROOT, 'index.html'))).digest('hex').slice(0, 10);
  out('sw.js', serviceWorker(swVersion, precache));
}
