/**
 * Builds every HTML page from data/site.mjs.
 * Run: npm run pages   (no dependencies, plain Node 18+)
 * Output is committed, so the site deploys as static files with no build step.
 */
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { profile, projects, lab, analyses, services, process, credentials, faq, aboutText } from '../data/site.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const AVATAR = readFileSync(join(ROOT, 'src', 'avatar.svg'), 'utf8').trim();
const SIG = JSON.parse(readFileSync(join(ROOT, 'src', 'signature.json'), 'utf8'));
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const host = url => url ? url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : '';
const ext = 'target="_blank" rel="noopener noreferrer"';
const CATS = { client: 'Client work', product: 'Product', ai: 'AI & data' };
const WINE = '#6D1A2F';

/* ------------------------------------------------------------ brand */

// The monogram: the I and K of the signature, white on a burgundy tile
const MONO_TILE = 300;
function mono({ cls = 'mono', xmlns = false } = {}) {
  const { I, K, kdx, cx, cy } = SIG.mono, h = MONO_TILE / 2;
  return `<svg class="${cls}"${xmlns ? ' xmlns="http://www.w3.org/2000/svg"' : ''} viewBox="${cx - h} ${cy - h} ${MONO_TILE} ${MONO_TILE}" aria-hidden="true"><rect x="${cx - h}" y="${cy - h}" width="${MONO_TILE}" height="${MONO_TILE}" rx="${MONO_TILE * 0.28}" fill="${WINE}"/><g fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"><path d="${I}"/><path d="${K}" transform="translate(${kdx} 0)"/></g></svg>`;
}

// The signature: each letter is revealed by a pen stroke drawn along its outline, so it writes itself
function signature(id, cls = '') {
  const g = SIG.glyphs;
  const weights = g.map((x, i) => (i === 0 || i === 3) ? 1.5 : 1);
  const total = weights.reduce((a, b) => a + b, 0);
  const T = 1250; // ms for the name; the swash follows
  let t = 0;
  const timing = weights.map(w => { const dur = (w / total) * T; const del = t; t += dur * 0.78; return [Math.round(del), Math.round(dur * 1.25)]; });
  const swashDel = Math.round(t + 60);
  const [cx] = SIG.center;
  return `<svg class="sig ${cls}" viewBox="${SIG.viewBox}" aria-hidden="true" data-sig>
  <defs>
    ${g.map((x, i) => `<mask id="${id}${i}" maskUnits="userSpaceOnUse" x="-80" y="-220" width="900" height="320"><path class="pen" d="${x.d}" pathLength="1" style="--del:${timing[i][0]}ms;--dur:${timing[i][1]}ms"/></mask>`).join('\n    ')}
    <mask id="${id}s" maskUnits="userSpaceOnUse" x="-80" y="-220" width="900" height="320"><path class="pen pen-swash" d="${SIG.swash.center}" pathLength="1" style="--del:${swashDel}ms;--dur:380ms"/></mask>
  </defs>
  <g class="sig-ink">
    ${g.map((x, i) => `<path class="gl${i === 0 ? ' gl-i' : i === 3 ? ' gl-k' : ''}" d="${x.d}" mask="url(#${id}${i})" style="--from:${(cx - x.x).toFixed(0)}"/>`).join('\n    ')}
    <path class="gl gl-swash" d="${SIG.swash.d}" mask="url(#${id}s)"/>
  </g>
</svg>`;
}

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
<meta name="theme-color" content="#0E0C0D">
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
<script>(function(d){d.classList.add('js');${intro ? `try{if(!sessionStorage.getItem('ik-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('is-intro')}catch(e){}` : ''}})(document.documentElement)</script>
</head>
<body class="tone-dark">
${intro ? `<div class="intro" aria-hidden="true">
  <div class="intro-paper"></div>
  <div class="intro-stage">${signature('si')}</div>
  <p class="intro-role">Designer, developer &amp; data scientist</p>
</div>
<div class="intro-logo" aria-hidden="true">${mono()}</div>
` : ''}<a class="skip" href="#main">Skip to content</a>
<div class="cursor is-hidden" aria-hidden="true"><span class="cur-lens"><span class="cur-label"></span></span><span class="cur-dot"></span></div>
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
  return `<header class="site-header" data-tone="dark">
  <div class="wrap">
    <div class="header-inner">
      <a class="brand" href="${home}" aria-label="${esc(profile.name)}, home">
        <span class="brand-mark">${mono()}</span>
        <span class="brand-text"><span class="brand-name">${esc(profile.name)}</span><span class="brand-role">Designer &amp; developer</span></span>
      </a>
      <nav class="nav" id="nav" aria-label="Main">
        <ul class="nav-list">
          <li><a class="nav-link" href="${home}#work">Work</a></li>
          <li><a class="nav-link" href="${home}#services">Services</a></li>
          <li><a class="nav-link" href="${home}#about">About</a></li>
          <li><a class="nav-link" href="${home}#faq">FAQ</a></li>
        </ul>
        <a class="btn btn-primary btn-sm" href="${home}#contact">Start a project <span class="arrow" aria-hidden="true">→</span></a>
      </nav>
      <button class="sound-btn" type="button" aria-pressed="true" aria-label="Sound effects on" title="Sound effects"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z"/><path class="sw sw1" d="M15.5 9.2a4 4 0 0 1 0 5.6"/><path class="sw sw2" d="M18.2 6.8a7.4 7.4 0 0 1 0 10.4"/><path class="sx" d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button>
      <button class="menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav"><span></span></button>
    </div>
  </div>
</header>`;
}

function footer(r) {
  const home = r || './';
  return `<footer class="site-footer tone-dark band sheet" data-tone="dark">
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-sign">${signature('sf', 'sig-footer')}<p class="small">Designed and built by hand in Nairobi.</p></div>
      <div class="footer-cta">
        <p class="eyebrow">Got something to build?</p>
        <a class="btn btn-primary" href="${home}#contact">Start a project <span class="arrow" aria-hidden="true">→</span></a>
      </div>
    </div>
    <div class="footer-grid">
      <div class="footer-meta">
        <a class="brand" href="${home}" aria-label="Home"><span class="brand-mark">${mono()}</span><span class="brand-name">${esc(profile.name)}</span></a>
        <span class="small">© 2026 · ${esc(profile.location)} · <span data-clock></span></span>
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
  </div>
</footer>`;
}

/* ------------------------------------------------------------ pieces */

function media(p, r, { badge = true } = {}) {
  const inner = p.cover
    ? `<div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>${esc(host(p.live) || host(p.code))}</span></div><img src="${r}assets/img/${p.cover}" alt="${esc(p.title)} interface" loading="lazy" decoding="async" width="1260" height="700"></div>`
    : `<div class="type-cover" role="img" aria-label="${esc(p.title)}"><span>${esc(p.type)}</span><strong>${esc(p.title)}</strong><span>${esc(p.stack.slice(0, 3).join(' · '))}</span></div>`;
  return `<div class="work-media" style="--tint:${p.tint}">${badge ? `<span class="glass-tag tl">${esc(CATS[p.category])}</span><span class="glass-tag tr">${p.year}</span>` : ''}${inner}</div>`;
}

function workCard(p, i, list) {
  // First and last span the row; with an odd number in between, the middle one does too, so no card sits alone
  const mid = (list.length - 2) % 2 === 1 ? Math.floor((list.length - 1) / 2) : -1;
  const wide = i === 0 || i === list.length - 1 || i === mid;
  return `<a class="work-card reveal${wide ? ' is-wide' : ''}" href="work/${p.id}.html" data-cursor="View case study">
  ${media(p, '')}
  <div class="work-body">
    <span class="eyebrow">${esc(p.type)} · ${esc(p.role)}</span>
    <h3 class="h3">${esc(p.title)}</h3>
    <p class="body">${esc(p.tagline)}</p>
    <div class="work-foot">
      <span class="work-stat"><strong>${esc(p.outcomes[0][0])}</strong> ${esc(p.outcomes[0][1])}</span>
      <span class="cta">Case study <span class="arrow" aria-hidden="true">→</span></span>
    </div>
  </div>
</a>`;
}

// The "More builds" index: everything that isn't a featured case study, grouped by kind
function moreBuilds() {
  const byId = Object.fromEntries(projects.map(p => [p.id, p]));
  const row = ({ title, kind, year, href, external, code, img, note }) => `<li class="ix-row"${img ? ` data-preview="assets/img/${img}"` : ''}>
          <a class="ix-main" href="${href}"${external ? ` ${ext}` : ''}>
            <span class="ix-title">${esc(title)}${note ? ` <em>${esc(note)}</em>` : ''}</span>
            <span class="ix-kind">${esc(kind)}</span>
            <span class="ix-year">${esc(year)}</span>
            <span class="ix-go" aria-hidden="true">${external ? '↗' : '→'}</span>
          </a>${code ? `<a class="ix-code" href="${code}" ${ext}>Code</a>` : ''}
        </li>`;
  const caseRow = (id, extra = {}) => { const p = byId[id]; return row({ title: p.title, kind: p.tagline.replace(/^A hackathon build: (.)/, (m, c) => c.toUpperCase()).replace(/\.$/, ''), year: p.year, href: `work/${p.id}.html`, img: p.cover, code: p.code, ...extra }); };
  const labRow = id => { const l = lab.find(x => x.id === id); return row({ title: l.title, kind: `${l.kind} · ${l.facts[0]}`, year: l.year, href: l.live || l.code, external: true, code: l.live ? l.code : null, img: l.image && !/countdown/.test(l.image) ? l.image : null }); };
  const groups = [
    ['Products', [caseRow('fliq')]],
    ['AI & data', [caseRow('mifugo-ai', { note: 'hackathon' }), labRow('quantum-rps'), ...analyses.map(a => row({ title: a.title, kind: `Data analysis · ${a.stat} ${a.statLabel}`, year: '2026', href: a.live, external: true, code: a.code }))]],
    ['Experiments', ['gridlock', 'finance-dashboard', 'fixture-board', 'countdown'].map(labRow)],
  ];
  return groups.map(([name, rows]) => `<div class="ix-group reveal">
      <p class="eyebrow">${esc(name)}<span class="count">${rows.length}</span></p>
      <ul class="ix-list">
        ${rows.join('\n        ')}
      </ul>
    </div>`).join('\n    ');
}

/* ------------------------------------------------------------ home */

function home() {
  const featured = projects.filter(p => p.featured);
  const print = (src, alt, cap, n, cls = '', pos = '50% 30%') =>
    `<figure class="print ${cls}"><div class="print-img"><img src="assets/img/${src}" alt="${esc(alt)}" loading="lazy" decoding="async" style="object-position:${pos}"></div><figcaption class="print-cap"><span>${esc(cap)}</span><span class="n">${n}</span></figcaption></figure>`;

  const body = `
<div class="band tone-dark" data-tone="dark">
<section class="hero">
  <div class="aura" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow hero-eyebrow reveal" style="--d:0ms"><span class="pulse" aria-hidden="true"></span>Designer, developer &amp; data scientist · Nairobi</p>
      <h1 class="display reveal" style="--d:80ms">I build websites and systems <span class="hl">that do real work.</span></h1>
      <p class="lead reveal" style="--d:200ms">I design it. I build it. I measure what it does.</p>
      <div class="btn-row reveal" style="--d:300ms">
        <a class="btn btn-primary" href="#contact">Start a project <span class="arrow" aria-hidden="true">→</span></a>
        <a class="btn btn-ghost" href="#work">See the work</a>
      </div>
      <div class="hero-proof glass reveal" style="--d:400ms">
        <span><strong>3</strong> client sites live</span>
        <span><strong>M-Pesa</strong> and card payments</span>
        <span><strong>Data Science</strong> at UoN</span>
      </div>
    </div>
    <div class="portrait reveal" style="--d:160ms">
      <div class="portrait-frame"><img src="assets/img/ian-hero.webp" alt="Ian Kamau pushing up his glasses" width="691" height="864" fetchpriority="high"></div>
      <div class="portrait-card glass"><span class="pc-name">Ian Kamau</span><span class="pc-meta">Nairobi · <span data-clock></span></span></div>
      <a class="hello glass" href="#contact"><span class="hello-face"><img src="assets/img/ian-cartoon.webp" alt="" width="240" height="240" decoding="async"></span><span class="hello-text"><strong>Habari, I’m Ian.</strong><span>Tell me what you’re building.</span></span></a>
    </div>
  </div>
</section>

<div class="strip">
  <div class="wrap strip-inner">
    <span class="eyebrow">Live now</span>
    <div class="strip-items">
      ${projects.filter(p => p.live && p.featured).map(p => `<a href="${p.live}" ${ext}><i aria-hidden="true"></i>${esc(p.title)}<span>${p.category === 'client' ? 'client' : 'live'}</span></a>`).join('\n      ')}
    </div>
  </div>
</div>
</div>

<div class="band tone-light sheet" data-tone="light">
<section class="section" id="work">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Selected work</p>
        <h2 class="h2 reveal">Built, shipped <span class="hl">and in use.</span></h2>
      </div>
      <p class="body reveal">Client sites and products I designed and built. Each one opens into the full story: the problem, the decisions and what it does now.</p>
    </div>
    <div class="work-grid">
      ${featured.map(workCard).join('\n      ')}
    </div>
  </div>
</section>
</div>

<div class="band tone-dark sheet" data-tone="dark">
<section class="section" id="services">
  <div class="aura aura-soft" aria-hidden="true"><i></i><i></i></div>
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">What I do</p>
        <h2 class="h2 reveal">Four kinds of work, <span class="hl">one person.</span></h2>
      </div>
      <p class="body reveal">Design first, then build, and the same person answers your messages throughout. You don’t need a technical brief: describe the problem and we work out the right tool together.</p>
    </div>
    <div class="services">
      ${services.map((s, i) => `<article class="service glass reveal" style="--d:${i * 70}ms">
        <div class="service-top"><span class="service-icon" aria-hidden="true">${ICONS[['design', 'web', 'systems', 'ai'][i]]}</span><span class="service-n">0${i + 1}</span></div>
        <h3 class="h3">${esc(s.title)}</h3>
        <p class="body">${esc(s.text)}</p>
        <ul class="service-list">${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="service-proof"><span class="eyebrow">See</span>${s.proof.map(([t, h]) => `<a class="link" href="${h.replace('index.html', '')}">${esc(t)}</a>`).join('')}</div>
      </article>`).join('\n      ')}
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
      <p class="body reveal">Four steps. You see the work at every one, and nothing is built until you’ve agreed the plan.</p>
    </div>
    <ol class="process">
      ${process.map(([t, d], i) => `<li class="step reveal" style="--d:${i * 80}ms"><span class="step-n">0${i + 1}</span><h3 class="h4">${esc(t)}</h3><p class="body">${esc(d)}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>
</div>

<div class="band tone-light sheet" data-tone="light">
<section class="section" id="about">
  <div class="wrap">
    <div class="about">
      <div class="about-visual reveal">
        <div class="illus"><img src="assets/img/illus/desk.svg" alt="Illustration of Ian working at a desk by a window, Nairobi skyline at dusk outside" loading="lazy" width="1000" height="1250"></div>
      </div>
      <div class="about-copy">
        <p class="eyebrow" style="margin-bottom:1.1rem">About</p>
        <p class="about-text reveal">${esc(aboutText)}</p>
        <dl class="creds reveal">
          ${credentials.map(([k, v]) => `<div class="cred"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n          ')}
        </dl>
        <div class="about-prints reveal">
          ${print('ian-campus.webp', 'Ian on campus at the University of Nairobi', 'On campus, UoN', '01', '', '45% 30%')}
          ${print('ian-speaking.webp', 'Ian speaking', '', '02', '', '50% 22%')}
          ${print('ian-window.webp', 'Ian sitting with his arms crossed', '', '03', '', '62% 0%')}
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section" id="more" style="padding-top:0">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Also built</p>
        <h2 class="h2 reveal">More builds</h2>
      </div>
    </div>
    <div class="ix">
    ${moreBuilds()}
    </div>
  </div>
  <div class="ix-preview" aria-hidden="true"><img alt=""></div>
</section>
</div>

<div class="band tone-dark sheet" data-tone="dark">
<section class="section" id="toolbox">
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
        ${[['Python', ''], ['Next.js', 'dark'], ['TypeScript', 'outline'], ['Supabase', ''], ['M-Pesa', 'wine'], ['PostgreSQL', 'dark'], ['Paystack', 'outline'], ['React', ''], ['Pandas', 'dark'], ['scikit-learn', 'outline'], ['Figma', 'wine'], ['Vercel', 'dark'], ['SQL', ''], ['Qiskit', 'outline'], ['Ollama', 'dark'], ['Gemma', '']].map(([t, c]) => `<span class="toy ${c}" data-shape="pill">${t}</span>`).join('\n        ')}
        <span class="toy toy-round" data-shape="circle">R</span>
        <span class="toy toy-mark" data-shape="circle">${mono()}</span>
      </div>
      <div class="toybox-bar">
        <button class="btn btn-primary btn-sm toy-drop" type="button">Drop them <span aria-hidden="true">↓</span></button>
        <button class="btn btn-ghost btn-sm toy-reset" type="button" hidden>Put them back</button>
        <span class="toy-hint">Then grab one and throw it.</span>
      </div>
    </div>
  </div>
</section>
</div>

<div class="band tone-light sheet" data-tone="light">
<section class="section" id="faq">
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
</div>

<div class="band tone-wine sheet" data-tone="wine">
<section class="section" id="contact">
  <div class="wrap">
    <div class="scene reveal">
      <img src="assets/img/illus/rooftop.svg" alt="Illustration of Ian working on a laptop on a Nairobi rooftop at dusk" loading="lazy" width="1600" height="800">
      <div class="scene-copy">
        <p class="eyebrow" style="margin-bottom:.9rem">Contact</p>
        <h2 class="h2">Have a project in mind? <span class="hl">Let’s build it properly.</span></h2>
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
        ${print('ian-thumbs.webp', 'Ian giving two thumbs up', 'Talk soon', 'IK', 'contact-print', '50% 30%')}
      </div>
      <form class="form glass" id="enquiry" data-to="${profile.email}">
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
          <button class="btn btn-primary" type="submit">Send <span class="arrow" aria-hidden="true">→</span></button>
        </div>
      </form>
    </div>
  </div>
</section>
</div>`;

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
<div class="band tone-dark" data-tone="dark">
<section class="case-head">
  <div class="aura" aria-hidden="true"><i></i><i></i><i></i></div>
  <div class="wrap">
    <nav class="crumbs eyebrow" aria-label="Breadcrumb"><a href="../#work">Work</a><span aria-hidden="true">/</span><span>${esc(p.title)}</span></nav>
    <h1 class="h1 reveal">${esc(p.title)}</h1>
    <p class="lead reveal">${esc(p.summary)}</p>
    <div class="btn-row reveal" style="margin-bottom:2.5rem">
      ${p.live ? `<a class="btn btn-primary" href="${p.live}" ${ext}>Visit the live site <span class="arrow" aria-hidden="true">↗</span></a>` : ''}
      ${p.code ? `<a class="btn btn-ghost" href="${p.code}" ${ext}>View the code</a>` : ''}
    </div>
    <dl class="case-meta glass">
      <div><dt class="eyebrow">Type</dt><dd>${esc(p.type)}</dd></div>
      <div><dt class="eyebrow">Role</dt><dd>${esc(p.role)}</dd></div>
      <div><dt class="eyebrow">Year</dt><dd>${p.year}</dd></div>
      <div><dt class="eyebrow">Stack</dt><dd>${esc(p.stack.join(', '))}</dd></div>
    </dl>
    <div class="case-cover reveal">${media(p, r, { badge: false })}</div>
  </div>
</section>
</div>
<div class="band tone-light sheet" data-tone="light">
<section class="case-main">
  <div class="wrap">
    <div class="outcomes">
      ${p.outcomes.map(([v, l]) => `<div class="outcome reveal"><div class="outcome-value">${esc(v)}</div><div class="outcome-label">${esc(l)}</div></div>`).join('\n      ')}
    </div>
    <div class="case-body">
      <nav class="case-toc" aria-label="On this page">
        ${[...sections, ['decisions', 'Key decisions']].map(([id, t], n) => `<a href="#${id}"><span>0${n + 1}</span>${t}</a>`).join('\n        ')}
      </nav>
      <div>
        ${sections.map(([id, t, txt], n) => `<section class="case-section" id="${id}">
          <p class="eyebrow">0${n + 1} · ${t}</p>
          <p>${esc(txt)}</p>
          ${n === 2 ? p.figures.map(([src, cap]) => `<figure class="figure"><div class="figure-img"><img src="${r}assets/img/${src}" alt="${esc(cap)}" loading="lazy" decoding="async"></div><figcaption>${esc(cap)}</figcaption></figure>`).join('') : ''}
        </section>`).join('\n        ')}
        <section class="case-section" id="decisions">
          <p class="eyebrow">04 · Key decisions</p>
          <ol class="decisions">${p.decisions.map(d => `<li>${esc(d)}</li>`).join('')}</ol>
        </section>
      </div>
    </div>
    <div class="case-end">
      <div class="case-cta tone-wine">
        <div><p class="eyebrow">Need something like this?</p><h2 class="h3">Let’s talk about what you’re building.</h2></div>
        <a class="btn btn-primary" href="../#contact">Start a project <span class="arrow" aria-hidden="true">→</span></a>
      </div>
      <a class="next-project" href="${next.id}.html" data-cursor="Next">
        <div><p class="eyebrow" style="margin-bottom:.6rem">Next case study</p><h2 class="h2">${esc(next.title)}</h2><p class="body" style="margin-top:.5rem">${esc(next.tagline)}</p></div>
        <span class="btn btn-ghost">Read <span class="arrow" aria-hidden="true">→</span></span>
      </a>
    </div>
  </div>
</section>
</div>`;
  return layout({ title: p.title, description: p.summary, depth: 1, body, path: `work/${p.id}.html` });
}

function notFound() {
  return layout({
    title: 'Page not found',
    description: 'This page does not exist.',
    body: `<div class="band tone-dark" data-tone="dark"><div class="aura" aria-hidden="true"><i></i><i></i><i></i></div><section class="wrap lost"><div><div class="lost-face">${AVATAR}</div><p class="eyebrow accent">404</p><h1 class="h1">This page doesn’t exist.</h1><p class="lead" style="margin-inline:auto">It may have moved. The work is still here.</p><div class="btn-row"><a class="btn btn-primary" href="/">Go home</a><a class="btn btn-ghost" href="/#work">See the work</a></div></div></section></div>`,
  });
}

function thanks() {
  return layout({
    title: 'Enquiry sent',
    description: 'Your enquiry has been sent to Ian Kamau.',
    path: 'thanks.html',
    noindex: true,
    body: `<div class="band tone-dark" data-tone="dark"><div class="aura" aria-hidden="true"><i></i><i></i><i></i></div><section class="wrap thanks">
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
      <a class="btn btn-primary" href="./"><span class="arrow" aria-hidden="true">←</span> Back to the site</a>
      <a class="btn btn-ghost" href="./#work">See the work</a>
      <a class="btn btn-ghost" href="${profile.whatsapp}" ${ext}>WhatsApp me</a>
    </div>
  </div>
</section></div>`,
  });
}

function offline() {
  // Shown in place of any page, at any depth, so every link and file path must be absolute
  return absolute(layout({
    title: 'Offline',
    description: 'You are offline.',
    path: 'offline',
    noindex: true,
    body: `<div class="band tone-dark" data-tone="dark"><div class="aura" aria-hidden="true"><i></i><i></i><i></i></div><section class="wrap lost"><div><div class="lost-face">${AVATAR}</div><p class="eyebrow accent">No connection</p><h1 class="h1">You’re offline.</h1><p class="lead" style="margin-inline:auto">This page hasn’t been saved on your device yet. Check your connection and try again. Pages you’ve already opened still work.</p><div class="btn-row"><a class="btn btn-primary" href="/">Go home</a><button class="btn btn-ghost" type="button" onclick="location.reload()">Try again</button></div></div></section></div>`,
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
  background_color: '#0E0C0D',
  theme_color: '#0E0C0D',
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

// Images keep their filenames when replaced, so each reference carries a hash of the file's bytes:
// a changed photo gets a new URL and browsers and the service worker fetch it fresh.
const imgHash = new Map();
const stampImages = text => text.replace(/assets\/img\/[\w./-]+?\.(?:webp|png|jpe?g|svg|gif)(?![\w?])/g, m => {
  if (!imgHash.has(m)) {
    const f = join(ROOT, m);
    imgHash.set(m, existsSync(f) ? createHash('sha1').update(readFileSync(f)).digest('hex').slice(0, 8) : null);
  }
  const h = imgHash.get(m);
  return h ? `${m}?v=${h}` : m;
});
const out = (rel, html) => {
  const f = join(ROOT, rel); mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, /\.(html|js|webmanifest)$/.test(rel) ? stampImages(html) : html);
  console.log('wrote', rel);
};
out('index.html', home());
projects.forEach((p, i) => out(`work/${p.id}.html`, caseStudy(p, i)));
out('404.html', notFound());
out('thanks.html', thanks());
out('offline.html', offline());
out('favicon.svg', mono({ cls: 'mono', xmlns: true }) + '\n');
out('manifest.webmanifest', JSON.stringify(manifest, null, 2) + '\n');
{
  const precache = ['/', '/offline', `/assets/css/site.css?v=${VER}`, `/assets/js/site.js?v=${VER}`, '/favicon.svg', '/assets/img/ian-hero.webp', '/assets/img/icons/icon-192.png'];
  const swVersion = createHash('sha1').update(VER).update(readFileSync(join(ROOT, 'index.html'))).digest('hex').slice(0, 10);
  out('sw.js', serviceWorker(swVersion, precache));
}
