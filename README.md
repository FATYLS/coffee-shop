# Coffee — Fuel your moment

Animated coffee-shop website built with **Next.js 16 (App Router)**, **GSAP 3** (ScrollTrigger, Flip, SplitText) and **Lenis** smooth scroll.

## Pages
| Route | Content |
| --- | --- |
| `/` | Hero with exploding cups, statement, drinks, giant type band, "Every cup" pinned scene with bean rain, gallery, branches, testimonial, FAQ, stories |
| `/menu` | Full menu with animated (Flip) filters |
| `/branch` | All six cafés |
| `/blog` | Stories with filters + brew masters |
| `/blog/[slug]` | Article (the pour-over guide is fully written) |
| `/reservation` | Booking form (front-end demo, nothing is sent) |

## Motion
- **Intro**: the coffee bean cracks, beans burst out of the crack and the two halves fly apart.
- **Liquid page transitions**: a coffee wave fills the screen and drains to reveal the next page.
- **WebGL "crema" shader** behind every hero, swirling under the pointer.
- Custom stretchy cursor, 3D tilt + glare on cards, scroll-velocity skew, letters lifting near the pointer, particle bursts on click.

Everything is disabled with `prefers-reduced-motion`, and pointer effects only run on mouse devices.

## Structure
```
app/            routes, layout, fonts, global CSS
components/     Experience (Lenis, FX, intro, transitions), Nav, Footer, cards, sections, form
lib/data.ts     menu, branches, posts, FAQ…
lib/fx.ts       particles, cursor, crema shader, liquid wave, bean rain, tilt, skew
lib/animations.ts  per-page GSAP timelines (run inside a gsap.context per route)
public/img      cut-outs and photos
```

## Develop
```bash
npm install
npm run dev
```
Deploys on Vercel with zero config.
