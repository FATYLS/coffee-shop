/**
 * Page animations. `animatePage` runs inside a gsap.context created by <Experience/>
 * every time a route mounts; everything it creates is reverted when the route leaves.
 * It returns a paused "hero" timeline that plays once the intro / page transition reveals the page.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import type { FX } from './fx';

export type Env = { fx: FX; cleanups: (() => void)[] };

const DESKTOP = '(min-width: 761px)';
const MOBILE = '(max-width: 760px)';
const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => Array.from(c.querySelectorAll<T>(s));

export function animatePage(page: HTMLElement, env: Env): gsap.core.Timeline {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power4.out' } });
  if (env.fx.REDUCE) return tl;
  const chars = common(page, tl, env);
  const name = page.dataset.page;
  if (name === 'home') home(page, tl, env, chars);
  if (name === 'article') article(page, tl);
  if (name === 'reservation') reservation(page);
  return tl;
}

/* ------------------------------------------------------------------ shared */
function common(page: HTMLElement, tl: gsap.core.Timeline, { fx, cleanups }: Env) {
  const hero = $('.hero', page)!;
  const title = $('[data-hero-title]', hero)!;

  // hero title: characters rise out of a mask, then follow the pointer
  const st = new SplitText(title, { type: 'words,chars', mask: 'words' });
  tl.from(st.chars, { yPercent: 115, rotate: 6, duration: 1.1, stagger: 0.025 }, 0);
  tl.call(() => {
    st.masks.forEach(m => ((m as HTMLElement).style.overflow = 'visible'));
    cleanups.push(fx.proximity(st.chars, hero, { radius: 260, y: -46, scale: 0.22, rot: 10 }));
  }, undefined, 1.4);

  const vis = $('.hero-visual img', hero);
  if (vis) {
    tl.from(vis, { yPercent: 40, scale: 0.7, rotation: -6, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.15);
    const fl = gsap.to(vis, { y: -10, rotation: '+=1.2', duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut', paused: true });
    tl.call(() => { fl.play(); }, undefined, '>');
    gsap.to(vis, { scale: 1.12, yPercent: 10, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  }
  if (page.dataset.page !== 'home') {
    gsap.to(title, { yPercent: -35, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  }

  // section titles
  $$('[data-split]', page).forEach(h => {
    const s = new SplitText(h, { type: 'lines,words', mask: 'lines' });
    gsap.from(s.words, { yPercent: 110, duration: 1, stagger: 0.06, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 86%' } });
  });

  // cards rise in batches
  const items = $$('.drink, .branch, .post, .chef, .qa', page);
  gsap.set(items, { y: 70, opacity: 0 });
  ScrollTrigger.batch(items, {
    start: 'top 92%',
    onEnter: b => { gsap.to(b, { y: 0, opacity: 1, stagger: 0.09, duration: 1, ease: 'power3.out', overwrite: true }); },
  });
  cleanups.push(fx.tilt($$('.drink, .post, .branch, .chef', page)));

  // drinks splash when hovered
  if (fx.FINE) {
    $$('.drink', page).forEach(card => {
      let last = 0;
      const enter = () => {
        if (performance.now() - last < 700) return;
        last = performance.now();
        const r = $('.drink-img', card)!.getBoundingClientRect();
        fx.burst(r.left + r.width / 2, r.top + r.height * 0.25, { count: 12, kinds: ['drop'], power: 620, spread: 80, size: [12, 24], life: 1.6 });
      };
      card.addEventListener('pointerenter', enter);
      cleanups.push(() => card.removeEventListener('pointerenter', enter));
    });
  }

  // testimonial board tilts into place and follows the pointer
  $$('.testi', page).forEach(t => {
    gsap.from($('img', t), { rotationX: 38, scale: 0.82, y: 90, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'center 60%', scrub: 1 } });
    if (!fx.FINE) return;
    const rx = gsap.quickTo(t, 'rotationX', { duration: 0.8 }), ry = gsap.quickTo(t, 'rotationY', { duration: 0.8 });
    const mv = (e: PointerEvent) => { const r = t.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 10); rx(-((e.clientY - r.top) / r.height - 0.5) * 8); };
    const lv = () => { rx(0); ry(0); };
    t.addEventListener('pointermove', mv); t.addEventListener('pointerleave', lv);
    cleanups.push(() => { t.removeEventListener('pointermove', mv); t.removeEventListener('pointerleave', lv); });
  });

  // footer (lives in the layout, re-animated for every page)
  const foot = $('.foot');
  if (foot) {
    gsap.from('.giant span', { yPercent: 105, stagger: 0.07, ease: 'none', scrollTrigger: { trigger: '.giant', start: 'top bottom', end: 'bottom bottom', scrub: 1 } });
    gsap.fromTo('.foot-cup img', { rotation: -14, scale: 0.8, y: 80 }, { rotation: 4, scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: foot, start: 'top bottom', end: 'center center', scrub: 1 } });
    gsap.to('.foot-cup', { y: -14, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.from('.foot-col a', { x: i => (i < 4 ? -40 : 40), opacity: 0, stagger: 0.05, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.foot-main', start: 'top 85%' } });
    cleanups.push(fx.proximity($$('.giant span'), foot, { radius: 360, y: -60, scale: 0.06, rot: 6 }));
    const cup = $('.foot-cup', foot)!;
    const splash = () => {
      const r = cup.getBoundingClientRect();
      fx.burst(r.left + r.width / 2, r.top + r.height * 0.3, { count: 46, power: 1300, spread: 150, kinds: ['bean', 'drop', 'drop', 'ground'] });
      gsap.fromTo($('img', cup), { rotation: -8, scale: 1.08 }, { rotation: 4, scale: 1, duration: 1, ease: 'elastic.out(1.2,.35)', overwrite: 'auto' });
    };
    cup.addEventListener('click', splash);
    cleanups.push(() => cup.removeEventListener('click', splash));
  }
  return st.chars;
}

/* ------------------------------------------------------------------ home */
function home(page: HTMLElement, tl: gsap.core.Timeline, { fx, cleanups }: Env, chars: Element[]) {
  const hero = $('.hero-home', page)!;
  const wraps = ['.cw1', '.cw2', '.cw3'].map(c => $(c, hero)!);
  const cups = wraps.map(w => $('.cup', w)!);

  // entry
  tl.from(wraps, { yPercent: 140, duration: 1.5, stagger: { each: 0.12, from: 'center' }, ease: 'back.out(1.3)' }, 0.2)
    .from(cups, { rotation: '-=40', duration: 1.6, stagger: 0.1, ease: 'expo.out' }, 0.2)
    .from('.ribbon-hero', { opacity: 0, y: 60, duration: 1.2 }, 0.5)
    .from('.hero-home .h-splash-l', { x: -200, rotation: -30, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.3)
    .from('.hero-home .h-splash-r', { x: 200, rotation: 30, opacity: 0, duration: 1.4, ease: 'expo.out' }, 0.3);
  const floats = cups.map((c, i) => gsap.to(c, { y: -16, rotation: '+=3', duration: 2.4 + i * 0.5, yoyo: true, repeat: -1, ease: 'sine.inOut', paused: true }));
  floats.push(gsap.to('.hero-home .h-splash', { scale: 1.05, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut', paused: true }));
  tl.call(() => floats.forEach(f => f.play()), undefined, '>');

  if (fx.FINE) {
    const qs = wraps.map((w, i) => gsap.quickTo(w, 'x', { duration: 1 + i * 0.2, ease: 'power3' }));
    const mv = (e: PointerEvent) => { const k = e.clientX / innerWidth - 0.5; qs.forEach((q, i) => q(k * [-30, 40, -50][i])); };
    hero.addEventListener('pointermove', mv);
    cleanups.push(() => hero.removeEventListener('pointermove', mv));
  }

  // scroll: the hero explodes — letters flip away, cups fly off, the centre cup rises
  const mmh = gsap.matchMedia();
  mmh.add(DESKTOP, () => {
    let burst = false;
    const n = chars.length;
    gsap.timeline({
      scrollTrigger: {
        trigger: hero, start: 'top top', end: '+=95%', scrub: 1, pin: true,
        onUpdate: self => {
          if (self.progress > 0.32 && !burst && self.direction > 0) {
            burst = true;
            const r = wraps[1].getBoundingClientRect();
            fx.burst(r.left + r.width / 2, r.top + r.height * 0.2, { count: 70, power: 1500, spread: 200, kinds: ['bean', 'drop', 'ground', 'ground'] });
          }
          if (self.progress < 0.1) burst = false;
        },
      },
    })
      .to(chars, { x: i => (i - n / 2) * 34, rotationX: -100, opacity: 0, stagger: { each: 0.012, from: 'center' }, ease: 'power2.in', duration: 0.55 }, 0)
      .to(wraps[0], { xPercent: -190, y: -240, rotation: -50, ease: 'power2.in', duration: 0.8 }, 0.05)
      .to(wraps[2], { xPercent: 190, y: -300, rotation: 50, ease: 'power2.in', duration: 0.8 }, 0.05)
      .to(wraps[1], { y: () => -innerHeight * 0.34, scale: 1.55, rotation: -10, ease: 'power2.inOut', duration: 1 }, 0)
      .to('.ribbon-hero', { yPercent: 70, opacity: 0, ease: 'power2.in', duration: 0.6 }, 0)
      .to('.hero-home .h-splash-l', { xPercent: -80, yPercent: -40, rotation: -40, opacity: 0, duration: 0.7 }, 0)
      .to('.hero-home .h-splash-r', { xPercent: 80, yPercent: -40, rotation: 40, opacity: 0, duration: 0.7 }, 0);
  });
  mmh.add(MOBILE, () => {
    const sc = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
    gsap.to(wraps[0], { y: -140, ease: 'none', scrollTrigger: sc });
    gsap.to(wraps[2], { y: -220, ease: 'none', scrollTrigger: sc });
    gsap.to(wraps[1], { y: -100, scale: 1.15, ease: 'none', scrollTrigger: sc });
  });

  // giant type band slides against the scroll
  const rows = $$('.bt-row', page);
  const band = { trigger: '.bigtype', start: 'top bottom', end: 'bottom top' };
  gsap.fromTo(rows[0], { xPercent: 0 }, { xPercent: -35, ease: 'none', scrollTrigger: { ...band, scrub: 0.6 } });
  gsap.fromTo(rows[1], { xPercent: -40 }, { xPercent: -5, ease: 'none', scrollTrigger: { ...band, scrub: 0.6 } });
  gsap.to($$('.bt-row svg', page), { rotation: 360, ease: 'none', scrollTrigger: { ...band, scrub: true } });

  // statement: words fill with espresso as you read
  const p = $('.stmt', page)!;
  gsap.to($$('.w', p), { color: '#49291c', stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 42%', scrub: true } });
  $$('.pill', p).forEach((pl, i) => {
    gsap.from(pl, { scale: 0, rotation: i ? 25 : -25, duration: 1, ease: 'back.out(2)', scrollTrigger: { trigger: pl, start: 'top 82%' } });
    gsap.fromTo($('img', pl), { xPercent: -14 }, { xPercent: 14, ease: 'none', scrollTrigger: { trigger: pl, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.cupword img', { y: 160, scale: 0.6, rotation: -16, ease: 'none', scrollTrigger: { trigger: '.cupword', start: 'top bottom', end: 'center 55%', scrub: 1 } });

  // pinned scenes
  const mm = gsap.matchMedia();
  mm.add(DESKTOP, () => {
    const rain = fx.beanRain($('.every', page)!);
    gsap.timeline({
      scrollTrigger: {
        trigger: '.every', start: 'top top', end: '+=140%', scrub: 1, pin: true,
        onToggle: self => rain.setActive(self.isActive), onLeaveBack: () => rain.clear(),
      },
    })
      .fromTo('.ev-cup img', { rotation: -40, scale: 0.55, yPercent: 60 }, { rotation: 0, scale: 1, yPercent: 0, ease: 'power2.out', duration: 1 })
      .from('.f1', { x: -260, opacity: 0, rotation: -8, duration: 0.5 }, 0.25)
      .from('.f2', { x: 260, opacity: 0, rotation: 8, duration: 0.5 }, 0.4)
      .from('.f3', { x: -260, opacity: 0, rotation: 8, duration: 0.5 }, 0.55)
      .from('.f4', { x: 260, opacity: 0, rotation: -8, duration: 0.5 }, 0.7)
      .to('.ev-cup img', { rotation: 14, scale: 1.06, duration: 0.6 }, 1)
      .fromTo('.ev-splash-tr', { scale: 0.4, opacity: 0, rotation: -60 }, { scale: 1.1, opacity: 1, rotation: -30, duration: 0.8 }, 0.2)
      .fromTo('.ev-splash-bl', { scale: 0.4, opacity: 0, rotation: 60 }, { scale: 1.1, opacity: 1, rotation: 30, duration: 0.8 }, 0.4);

    // crafted: photos burst out of a stack around COFFEE!
    const stage = $('.cstage', page)!;
    const imgs = $$('.cimg', stage);
    const delta = (el: Element, axis: 'x' | 'y') => {
      const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
      return axis === 'x' ? s.left + s.width / 2 - (r.left + r.width / 2) : s.top + s.height / 2 - (r.top + r.height / 2);
    };
    gsap.timeline({ scrollTrigger: { trigger: '.crafted', start: 'top top', end: '+=150%', scrub: 1, pin: true, invalidateOnRefresh: true } })
      .from(imgs, { x: i => delta(imgs[i], 'x'), y: i => delta(imgs[i], 'y'), rotation: i => [-12, 8, -5, 14, -9, 6][i], scale: 0.7, stagger: 0.04, ease: 'power3.inOut', duration: 1 })
      .from('.cword', { scale: 0.3, rotation: -12, opacity: 0, duration: 0.6, ease: 'back.out(1.6)' }, 0.35)
      .to(imgs, { y: i => [-20, -30, -30, 30, 30, 20][i], duration: 0.4, ease: 'none' }, 1);

    let off = () => {};
    if (fx.FINE) {
      const depth = [6, -9, 11, -7, 8, -12];
      const qx = imgs.map(im => gsap.quickTo(im, 'xPercent', { duration: 1.1, ease: 'power3' }));
      const qy = imgs.map(im => gsap.quickTo(im, 'yPercent', { duration: 1.1, ease: 'power3' }));
      const wx = gsap.quickTo('.cword', 'xPercent', { duration: 1.4, ease: 'power3' }), wy = gsap.quickTo('.cword', 'yPercent', { duration: 1.4, ease: 'power3' });
      const mv = (e: PointerEvent) => {
        const b = stage.getBoundingClientRect(), px = (e.clientX - b.left) / b.width - 0.5, py = (e.clientY - b.top) / b.height - 0.5;
        imgs.forEach((_, i) => { qx[i](px * depth[i]); qy[i](py * depth[i]); });
        wx(-px * 6); wy(-py * 6);
      };
      stage.addEventListener('pointermove', mv);
      off = () => stage.removeEventListener('pointermove', mv);
    }
    return () => { rain.destroy(); off(); };
  });
  mm.add(MOBILE, () => {
    gsap.from('.feat', { y: 60, opacity: 0, stagger: 0.1, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.every-stage', start: 'top 80%' } });
    gsap.from('.ev-cup img', { rotation: -30, scale: 0.7, duration: 1.2, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.ev-cup', start: 'top 85%' } });
    gsap.from('.cimg, .cword', { y: 60, opacity: 0, scale: 0.9, stagger: 0.07, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.cstage', start: 'top 80%' } });
  });
}

/* ------------------------------------------------------------------ article */
function article(page: HTMLElement, tl: gsap.core.Timeline) {
  tl.from($$('.meta span', $('.hero', page)!), { y: 20, opacity: 0, stagger: 0.1, duration: 0.8 }, 0.1)
    .from($$('.h-splash-l', page), { x: -220, rotation: -40, opacity: 0, duration: 1.5, ease: 'expo.out' }, 0.1)
    .from($$('.h-splash-r', page), { x: 220, rotation: 40, opacity: 0, duration: 1.5, ease: 'expo.out' }, 0.1);
  const fl = gsap.to($$('.h-splash', page), { scale: 1.06, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut', paused: true });
  tl.call(() => { fl.play(); }, undefined, '>');
  const art = $('.article', page);
  if (art) gsap.to($('.read-progress i', page), { scaleX: 1, ease: 'none', scrollTrigger: { trigger: art, start: 'top 70%', end: 'bottom bottom', scrub: true } });
  const fig = $('.article-fig', page);
  if (fig) {
    gsap.from(fig, { clipPath: 'inset(18% 12% 18% 12% round 14px)', ease: 'none', scrollTrigger: { trigger: fig, start: 'top 95%', end: 'top 35%', scrub: 1 } });
    gsap.fromTo($('img', fig), { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } });
  }
  $$('.prose h2, .prose p', page).forEach(el => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
}

/* ------------------------------------------------------------------ reservation */
function reservation(page: HTMLElement) {
  gsap.from($$('.fld, .resa .btn', page), { y: 40, opacity: 0, stagger: 0.05, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '#resa', start: 'top 85%' } });
}
