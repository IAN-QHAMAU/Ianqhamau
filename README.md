# Ian Kamau, portfolio

Developer & data scientist in Nairobi. Websites, systems and AI tools.

**Live:** https://ianqhamau.vercel.app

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

## Enquiry form (Resend)

The contact form posts to `api/enquiry.js`, a Vercel serverless function that emails each enquiry through [Resend](https://resend.com). Replying to the email answers the visitor directly.

1. Sign up at resend.com with **kamauian118@gmail.com** and create an API key.
2. In Vercel: Project → Settings → Environment Variables, add `RESEND_API_KEY` with that key, then redeploy.

Until a domain is verified in Resend, mail is sent from `onboarding@resend.dev`, which Resend only delivers to the address the account was created with. That is why the account must use the same email the enquiries go to. With a verified domain, also set `ENQUIRY_FROM` (for example `Ian Kamau <hello@yourdomain.com>`). `ENQUIRY_TO` changes the inbox.

If the function is unavailable, the form falls back to opening the visitor's email app with the message filled in.

## Sounds and physics

- UI sounds in `assets/sfx/` come from [UI SFX](https://github.com/romainsimon/uisfx) and are public domain (CC0, see `assets/sfx/LICENSE.txt`). Visitors can mute them with the speaker button in the header.
- The Toolbox gravity section uses [Matter.js](https://brm.io/matter-js/) (MIT), saved in `assets/js/vendor/` and loaded only when someone presses "Drop them".

## App (PWA)

The site installs as an app on phones and computers ("Install the app" in the footer, where the browser supports it).
`npm run pages` also writes `manifest.webmanifest`, `sw.js` and `offline.html`. The service worker loads pages from the network first and falls back to saved copies offline; it never caches `/api/`. CSS and JS links carry a `?v=` fingerprint, so each deploy loads fresh files.
