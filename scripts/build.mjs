/**
 * Builds every HTML page from data/site.mjs.
 * Run: npm run pages   (no dependencies, plain Node 18+)
 * Output is committed, so the site deploys as static files with no build step.
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { profile, projects, lab, analyses, services, process, credentials, faq } from '../data/site.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const host = url => url ? url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : '';
const ext = 'target="_blank" rel="noopener noreferrer"';
const CATS = { web: 'Websites', systems: 'Systems & tools', ai: 'AI & data' };

const ICONS = {
  web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/></svg>',
  systems: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><ellipse cx="12" cy="6" rx="7" ry="2.6"/><path d="M5 6v6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6M5 12v6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-6"/></svg>',
  ai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 19V5M4 19h16M8 15l3-4 3 2 4-6"/></svg>',
};

/* ------------------------------------------------------------ layout */

function layout({ title, description, depth = 0, body, path = '' }) {
  const r = depth ? '../'.repeat(depth) : '';
  const fullTitle = title ? `${title} — ${profile.name}` : `${profile.name} — Websites, systems and AI tools, built in Nairobi`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${esc(profile.name)}">
<meta name="theme-color" content="#0B0C0B">
<link rel="canonical" href="${profile.siteUrl}/${path}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${profile.siteUrl}/assets/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@500;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${r}assets/css/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${header(r)}
<main id="main">
${body}
</main>
${footer(r)}
<script src="${r}assets/js/site.js" defer></script>
</body>
</html>
`;
}

function header(r) {
  const home = r || './';
  return `<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${home}" aria-label="${esc(profile.name)}, home">
      <span class="brand-mark" aria-hidden="true">IK</span>
      <span class="brand-name">${esc(profile.name)}</span>
      <span class="brand-role">${esc(profile.role)}</span>
    </a>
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
      <a class="brand" href="${home}"><span class="brand-mark" aria-hidden="true">IK</span><span class="brand-name">${esc(profile.name)}</span></a>
      <p class="small" style="margin-top:.75rem">© 2026 · ${esc(profile.location)}</p>
    </div>
    <nav class="footer-links" aria-label="Elsewhere">
      <a href="mailto:${profile.email}">Email</a>
      <a href="${profile.linkedin}" ${ext}>LinkedIn</a>
      <a href="${profile.github}" ${ext}>GitHub</a>
      <a href="${home}#work">Work</a>
      <a href="${home}#contact">Start a project</a>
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
  return `<a class="work-card reveal" href="work/${p.id}.html" data-category="${p.category}">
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
  const clients = projects.filter(p => p.live && /Client/.test(p.type));
  const counts = Object.fromEntries(Object.keys(CATS).map(k => [k, projects.filter(p => p.category === k).length]));

  const body = `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <a class="availability reveal" href="#contact"><span class="dot" aria-hidden="true"></span>Taking on new projects for 2027</a>
      <h1 class="display reveal">I build websites, systems and AI tools <span class="soft">that people</span> <span class="hl">actually use.</span></h1>
      <p class="lead reveal">I’m Ian, a developer and data scientist in Nairobi. I help organisations, schools and growing businesses replace paperwork, WhatsApp threads and spreadsheets with software that is fast, secure and built for phones.</p>
      <div class="btn-row reveal">
        <a class="btn btn-accent" href="#contact">Start a project <span class="arrow" aria-hidden="true">→</span></a>
        <a class="btn btn-ghost" href="#work">See the work</a>
      </div>
      <div class="hero-proof reveal">
        <span><strong>${clients.length} client sites</strong> live in production</span><span class="sep" aria-hidden="true"></span>
        <span><strong>M-Pesa</strong> payments</span><span class="sep" aria-hidden="true"></span>
        <span><strong>AI</strong> that works offline</span>
      </div>
    </div>
    <figure class="portrait reveal">
      <div class="portrait-frame"><img src="assets/img/ian-portrait.webp" alt="Portrait of Ian Kamau" width="1100" height="1294" fetchpriority="high"></div>
      <figcaption class="portrait-card">
        <span><span class="h4">${esc(profile.name)}</span><br><span class="small">${esc(profile.role)} · Nairobi</span></span>
        <span class="small" data-clock></span>
      </figcaption>
    </figure>
  </div>
</section>

<div class="strip">
  <div class="wrap strip-inner">
    <span class="eyebrow">Live and in use</span>
    <div class="strip-items">
      ${projects.filter(p => p.live).map(p => `<a href="${p.live}" ${ext}>${esc(p.title)}<span>${/Client/.test(p.type) ? 'client' : 'live'}</span></a>`).join('\n      ')}
    </div>
  </div>
</div>

<section class="section" id="work">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Selected work</p>
        <h2 class="h2 reveal">Real problems, shipped and running.</h2>
      </div>
      <div>
        <p class="body reveal" style="margin-bottom:1.5rem">Each project starts with how people actually work, then removes the slow, manual part. Filter by what you need.</p>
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
        <p class="eyebrow">What I can build for you</p>
        <h2 class="h2 reveal">From a first website to the system that runs your day.</h2>
      </div>
      <p class="body reveal">Bring me the problem, not a spec. If it costs you time every week, there is usually a simple piece of software that fixes it.</p>
    </div>
    <div class="services">
      ${services.map((s, i) => `<article class="service reveal">
        <span class="service-icon" aria-hidden="true">${ICONS[['web', 'systems', 'ai'][i]]}</span>
        <h3 class="h3">${esc(s.title)}</h3>
        <p class="body">${esc(s.text)}</p>
        <ul class="service-list">${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="service-proof"><span class="eyebrow">See</span>${s.proof.map(([t, h]) => `<a class="link" href="${h.replace('index.html#data', '#more')}">${esc(t)}</a>`).join('')}</div>
      </article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section" id="process" style="padding-top:0">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">How we would work</p>
        <h2 class="h2 reveal">Clear steps. No surprises.</h2>
      </div>
      <p class="body reveal">You always know what is being built, what it will do and what happens next.</p>
    </div>
    <ol class="process">
      ${process.map(([t, d], i) => `<li class="step reveal"><span class="step-n">0${i + 1}</span><h3 class="h3">${esc(t)}</h3><p class="body">${esc(d)}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="section" id="about" style="padding-top:0">
  <div class="wrap about">
    <div class="about-photos reveal">
      <figure class="tall"><img src="assets/img/ian-campus.webp" alt="Ian Kamau on campus at the University of Nairobi" loading="lazy" width="1000" height="1000" style="object-position:45% 30%"></figure>
      <figure class="sq"><img src="assets/img/ian-speaking.webp" alt="Ian speaking in a lecture hall" loading="lazy" width="1300" height="1548" style="object-position:50% 25%"></figure>
      <figure class="sq"><img src="assets/img/quantumke.webp" alt="Ian at a QuantumKE event in Nairobi" loading="lazy" width="1500" height="1284" style="object-position:62% 40%"></figure>
    </div>
    <div class="about-copy">
      <p class="eyebrow" style="margin-bottom:1.1rem">About</p>
      <h2 class="h2 reveal">I care about why it works, and how it fails.</h2>
      <p class="reveal">I’m a Data Science student at the University of Nairobi who builds for the web from front to back. I’ve built donation flows and booking systems for clients, a past-paper platform for students, a real-time quiz game, and an offline AI assistant that helps farmers triage sick livestock in Swahili.</p>
      <p class="reveal">I don’t stop at making something work. I want to know how it can break, how to make it safer, and whether it actually solved the problem. That means mobile-first design for people on limited data, payments checked on the server, and access rules enforced in the database.</p>
      <dl class="creds reveal">
        ${credentials.map(([k, v]) => `<div class="cred"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n        ')}
      </dl>
      <div class="stack-line reveal">
        <p class="eyebrow" style="margin-bottom:.8rem">Toolkit</p>
        <div class="tags">${['Next.js', 'React', 'TypeScript', 'Python', 'Supabase', 'PostgreSQL', 'Paystack', 'Pandas', 'scikit-learn', 'Qiskit', 'R', 'SQL'].map(t => `<span class="tag">${t}</span>`).join('')}</div>
      </div>
    </div>
  </div>
</section>

<section class="section" id="more" style="padding-top:0">
  <div class="wrap">
    <div class="section-head">
      <div>
        <p class="eyebrow">Also built</p>
        <h2 class="h2 reveal">Experiments and data analyses.</h2>
      </div>
      <p class="body reveal">Smaller builds where I test ideas, plus analyses that start with a question and end with what to do about it.</p>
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
      <p class="eyebrow" style="margin-bottom:1.1rem">Questions</p>
      <h2 class="h2 reveal">Before we talk.</h2>
      <p class="body reveal" style="margin-top:1rem">Something else on your mind? <a class="link" href="#contact">Ask me directly.</a></p>
    </div>
    <div class="faq reveal">
      ${faq.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(q)}<span class="plus" aria-hidden="true"></span></summary><p>${esc(a)}</p></details>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="section" id="contact" style="padding-top:0">
  <div class="wrap">
    <div class="contact">
      <div class="contact-copy">
        <p class="eyebrow accent" style="margin-bottom:1.1rem">Start a project</p>
        <h2 class="h1">Tell me what’s slowing you down.</h2>
        <p class="lead">A few lines are enough. I\u2019ll come back with questions or a simple plan of what I would build.</p>
        <div class="contact-direct">
          <a href="mailto:${profile.email}"><span class="k">Email</span><span>${profile.email}</span></a>
          <a href="${profile.linkedin}" ${ext}><span class="k">LinkedIn</span><span>ian-kamau-ai ↗</span></a>
          <a href="${profile.github}" ${ext}><span class="k">GitHub</span><span>IAN-QHAMAU ↗</span></a>
          <span><span class="k">Local time</span><span data-clock></span></span>
        </div>
      </div>
      <form class="form" id="enquiry" data-to="${profile.email}">
        <div class="form-row">
          <div class="field"><label for="f-name">Your name</label><input id="f-name" name="name" autocomplete="name" required placeholder="Jane Wanjiru"></div>
          <div class="field"><label for="f-org">Organisation</label><input id="f-org" name="org" autocomplete="organization" placeholder="School, business or NGO"></div>
        </div>
        <fieldset class="field">
          <legend>What do you need?</legend>
          <div class="needs">
            ${['A website', 'Online forms or admissions', 'Payments (M-Pesa)', 'A booking or records system', 'A dashboard', 'An AI feature', 'Not sure yet'].map((n, i) => `<input type="checkbox" id="n${i}" name="need" value="${esc(n)}"><label for="n${i}">${esc(n)}</label>`).join('')}
          </div>
        </fieldset>
        <div class="field"><label for="f-msg">What should it do?</label><textarea id="f-msg" name="message" rows="5" required placeholder="We take admissions on paper and track fees in a notebook. We’d like parents to apply and pay online…"></textarea></div>
        <div class="form-foot">
          <p class="form-note">Opens your email app with this message ready to send. Nothing is stored on this site.</p>
          <button class="btn btn-accent" type="submit">Send enquiry <span class="arrow" aria-hidden="true">→</span></button>
        </div>
      </form>
    </div>
  </div>
</section>`;

  return layout({
    title: '',
    description: 'Ian Kamau is a developer and data scientist in Nairobi who builds websites, systems and AI tools for organisations, schools and growing businesses.',
    body,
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
    body: `<section class="wrap lost"><div><p class="eyebrow accent">404</p><h1 class="h1">This page doesn’t exist.</h1><p class="lead" style="margin-inline:auto">It may have moved. The work is still here.</p><div class="btn-row"><a class="btn btn-accent" href="/">Go home</a><a class="btn btn-ghost" href="/#work">See the work</a></div></div></section>`,
  });
}

/* ------------------------------------------------------------ write */

const out = (rel, html) => { const f = join(ROOT, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); console.log('wrote', rel); };
out('index.html', home());
projects.forEach((p, i) => out(`work/${p.id}.html`, caseStudy(p, i)));
out('404.html', notFound());
