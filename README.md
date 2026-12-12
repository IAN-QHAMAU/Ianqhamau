# Ian Kamau, portfolio

Developer & data scientist in Nairobi. Websites, systems and AI tools.

**Live:** https://ian-kamau-portfolio.vercel.app

## How it is built

A plain static site, no framework and no runtime dependencies.

| Path | What it is |
|---|---|
| `data/site.mjs` | Every word, project, link and FAQ on the site. Edit this. |
| `scripts/build.mjs` | Turns the data into `index.html`, `work/*.html` and `404.html`. |
| `assets/css/site.css` | The whole design system (tokens, layout, components). |
| `assets/js/site.js` | Menu, work filter, enquiry form, Nairobi clock, reveal on scroll. |
| `assets/img/` | Optimised WebP images. |

## Editing

```bash
# 1. change data/site.mjs
npm run pages      # regenerates the HTML
npm run serve      # preview at http://localhost:3000
```

The generated HTML is committed, so Vercel or GitHub Pages serve it as is. No build step is needed on deploy.

## Adding a project

Add an object to `projects` in `data/site.mjs` (copy an existing one), put a screenshot in `assets/img/work/`, run `npm run pages`. A new case study page appears at `work/<id>.html`, and its card shows up on the home page and in the filter.
