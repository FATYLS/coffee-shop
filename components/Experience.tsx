'use client';
/**
 * <Experience/> owns everything that lives across routes:
 * smooth scroll (Lenis), the FX engine, the intro (the bean tears open),
 * the liquid page transition, and re-running page animations on every route.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { createFX, type FX, type Crema, type Liquid } from '@/lib/fx';
import { animatePage } from '@/lib/animations';
import { ExperienceContext, type ExperienceApi } from './context';
import { Nav, MobileMenu } from './Nav';
import { Footer } from './Footer';
import { Logo } from './Sprites';

const LABELS: Record<string, string> = { '/': 'Coffee', '/menu': 'Menu', '/branch': 'Branch', '/blog': 'Blog', '/reservation': 'Reservation' };
const labelFor = (path: string) => LABELS[path] ?? (path.startsWith('/blog/') ? 'Story' : 'Coffee');

export function Experience({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  const fx = useRef<FX | null>(null);
  const lenis = useRef<Lenis | null>(null);
  const crema = useRef<Crema | null>(null);
  const liquid = useRef<Liquid | null>(null);
  const ctx = useRef<gsap.Context | null>(null);
  const cleanups = useRef<(() => void)[]>([]);
  // resolves with a wrapper: a GSAP timeline is thenable, so resolving with it directly would wait for it to finish
  const pending = useRef<((r: { tl: gsap.core.Timeline }) => void) | null>(null);
  const busy = useRef(false);
  const first = useRef(true);
  const liqSvg = useRef<SVGSVGElement>(null);
  const introRef = useRef<HTMLDivElement>(null);

  const scrollToTarget = useCallback((target: string | number, immediate = false) => {
    const l = lenis.current;
    if (typeof target === 'number') { l ? l.scrollTo(target, { immediate, force: true }) : window.scrollTo(0, target); return; }
    const el = document.querySelector<HTMLElement>(target);
    if (!el) return;
    l ? l.scrollTo(el, { offset: -80, duration: 1.4, immediate }) : el.scrollIntoView();
  }, []);

  /* --------------------------------------------------------- page (re)mount */
  const unmountPage = useCallback(() => {
    cleanups.current.forEach(f => f());
    cleanups.current = [];
    ctx.current?.revert();
    ctx.current = null;
  }, []);

  const mountPage = useCallback(() => {
    unmountPage();
    const page = document.querySelector<HTMLElement>('main[data-page]');
    const f = fx.current;
    if (!page || !f) return gsap.timeline({ paused: true });
    let tl = gsap.timeline({ paused: true });
    const env = { fx: f, cleanups: (cleanups.current = []) };
    ctx.current = gsap.context(() => { tl = animatePage(page, env); });
    crema.current?.attach(page.querySelector<HTMLElement>('.hero'));
    f.setSkew(Array.from(page.querySelectorAll<HTMLElement>('.drinks, .posts, .branches, .chefs, .faq-list')));
    let t = 0;
    const refresh = () => { clearTimeout(t); t = window.setTimeout(() => ScrollTrigger.refresh(), 200); };
    page.querySelectorAll('img').forEach(img => { if (!img.complete) img.addEventListener('load', refresh, { once: true }); });
    ScrollTrigger.refresh();
    return tl;
  }, [unmountPage]);

  /* --------------------------------------------------------- global setup */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, Flip, SplitText);
    history.scrollRestoration = 'manual';
    const f = createFX();
    fx.current = f;
    const off: (() => void)[] = [() => f.destroy()];
    const on = <K extends keyof DocumentEventMap>(type: K, fn: (e: DocumentEventMap[K]) => void) => {
      document.addEventListener(type, fn);
      off.push(() => document.removeEventListener(type, fn));
    };

    if (!f.REDUCE) {
      const l = new Lenis({ lerp: 0.1, smoothWheel: true });
      lenis.current = l;
      l.on('scroll', ScrollTrigger.update);
      const raf = (time: number) => l.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      off.push(() => { gsap.ticker.remove(raf); l.destroy(); lenis.current = null; });
    }
    f.cursor();
    crema.current = f.crema();
    if (liqSvg.current) liquid.current = f.liquid(liqSvg.current);
    f.skewLoop(() => lenis.current?.velocity ?? 0);

    // ribbons: drink names running along the curved bands
    const ribbons = new WeakMap<SVGTextContentElement, { unit: number; off: number }>();
    const ribbonTick: gsap.TickerCallback = (_t, dt) => {
      const v = Math.min(Math.abs(lenis.current?.velocity ?? 0) * 22, 700);
      document.querySelectorAll<SVGTextContentElement>('[data-ribbon]').forEach(tp => {
        let r = ribbons.get(tp);
        if (!r || !r.unit) {
          const len = tp.getComputedTextLength();
          if (!len) return;
          r = { unit: len / 8, off: r?.off ?? 0 };
          ribbons.set(tp, r);
        }
        r.off -= ((70 + v) * dt) / 1000;
        if (r.off <= -r.unit) r.off += r.unit;
        tp.setAttribute('startOffset', r.off.toFixed(1));
      });
    };
    if (!f.REDUCE) { gsap.ticker.add(ribbonTick); off.push(() => gsap.ticker.remove(ribbonTick)); }

    // coffee bursts out wherever you click
    on('pointerdown', e => {
      if ((e.target as Element).closest?.('input,select,textarea,label,.modal,.mmenu')) return;
      f.burst(e.clientX, e.clientY, { count: 9, power: 650, size: [10, 22], spread: 170, kinds: ['bean', 'drop', 'drop'] });
    });

    // magnetic buttons
    if (f.FINE && !f.REDUCE) {
      on('mousemove', e => {
        const b = (e.target as Element).closest?.<HTMLElement>('[data-magnetic]');
        if (!b) return;
        const r = b.getBoundingClientRect();
        gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4, duration: 0.4, ease: 'power3.out' });
      });
      on('mouseout', e => {
        const b = (e.target as Element).closest?.<HTMLElement>('[data-magnetic]');
        if (b && !b.contains(e.relatedTarget as Node | null)) gsap.to(b, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1,.35)' });
      });
    }

    // FAQ accordion + Flip filters (delegated: the markup is server-rendered)
    on('click', e => {
      const t = e.target as Element;
      const q = t.closest?.('.qa button');
      if (q) {
        const item = q.parentElement!;
        const open = !item.classList.contains('open');
        item.parentElement!.querySelectorAll('.qa.open').forEach(o => { if (o !== item) toggleQa(o as HTMLElement, false); });
        toggleQa(item, open);
        return;
      }
      const chip = t.closest?.<HTMLButtonElement>('.chips .chip');
      if (chip && !chip.classList.contains('on')) filterGrid(chip);
    });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    off.push(() => window.removeEventListener('keydown', onKey));

    return () => off.forEach(fn => fn());
  }, []);

  /* --------------------------------------------------------- route changes */
  useEffect(() => {
    const tl = mountPage();
    if (first.current) {
      first.current = false;
      runIntro(tl);
      return;
    }
    if (pending.current) {
      const resolve = pending.current;
      pending.current = null;
      resolve({ tl });
    } else {
      // back / forward
      scrollToTarget(0, true);
      tl.play();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => () => unmountPage(), [unmountPage]);

  /* --------------------------------------------------------- mobile menu */
  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen);
    const l = lenis.current;
    if (l) (menuOpen ? l.stop() : l.start());
    if (menuOpen) gsap.fromTo('#mmenu a', { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, stagger: 0.06, duration: 0.8, ease: 'power4.out', delay: 0.2 });
  }, [menuOpen]);

  /* --------------------------------------------------------- intro: the bean tears open */
  function runIntro(heroTl: gsap.core.Timeline) {
    const intro = introRef.current;
    const f = fx.current;
    const hash = window.location.hash;
    const done = () => {
      setIntroDone(true);
      lenis.current?.start();
      if (hash) scrollToTarget(hash);
    };
    if (!intro || !f || f.REDUCE) { heroTl.progress(1); done(); return; }
    const halves = Array.from(intro.querySelectorAll<HTMLImageElement>('.bean-half'));
    lenis.current?.stop();
    Promise.all(halves.map(i => i.decode().catch(() => undefined))).then(() => {
      const cnt = { v: 0 };
      const cntEl = intro.querySelector('.intro-count span')!;
      const crackBurst = () => {
        const x = innerWidth / 2;
        for (let i = 0; i < 16; i++) {
          f.burst(x, innerHeight * (0.12 + i * 0.05), { count: 7, angle: i % 2 ? 180 : 0, spread: 80, power: 1400, kinds: ['bean', 'ground', 'ground', 'drop'], size: [18, 38], life: 2.6 });
        }
      };
      const tl = gsap.timeline({ onComplete: done });
      tl.from('.intro-stage', { scale: 1.18, opacity: 0, duration: 1.1, ease: 'power3.out' })
        .to(cnt, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => { cntEl.textContent = String(Math.round(cnt.v)); } }, 0)
        .from('.intro-tag', { yPercent: -100, opacity: 0, duration: 0.8 }, 0.2)
        .to(halves, { x: i => (i ? 6 : -6), duration: 0.06, repeat: 7, yoyo: true, ease: 'none' }, '+=.05')
        .set(halves, { x: 0 })
        .to('.intro-count, .intro-tag', { opacity: 0, duration: 0.3 }, '<')
        .set(intro, { background: 'transparent', pointerEvents: 'none' })
        .add(crackBurst)
        .to(halves[0], { xPercent: -120, rotation: -9, transformOrigin: '100% 50%', duration: 1.6, ease: 'expo.inOut' })
        .to(halves[1], { xPercent: 120, rotation: 9, transformOrigin: '0% 50%', duration: 1.6, ease: 'expo.inOut' }, '<')
        .to('.intro-skip', { opacity: 0, duration: 0.3 }, '<')
        .add(() => { heroTl.play(); }, '<.55');
      intro.querySelector('.intro-skip')?.addEventListener('click', () => { tl.progress(1); heroTl.progress(1); });
      intro.addEventListener('click', e => { if (!(e.target as Element).closest('.intro-skip')) tl.timeScale(2.5); });
    });
  }

  /* --------------------------------------------------------- liquid page transition */
  const navigate = useCallback(async (href: string) => {
    const url = new URL(href, window.location.href);
    setMenuOpen(false);
    if (url.pathname === window.location.pathname) {
      if (url.hash) { history.replaceState(null, '', url.hash); scrollToTarget(url.hash); } else scrollToTarget(0);
      return;
    }
    if (busy.current) return;
    const f = fx.current, liq = liquid.current;
    if (!f || !liq || f.REDUCE) { router.push(url.pathname + url.hash); return; }
    busy.current = true;
    const curtain = document.getElementById('curtain')!;
    curtain.querySelector('.curtain-label')!.textContent = labelFor(url.pathname);
    await gsap.timeline()
      .set(curtain, { visibility: 'visible' })
      .add(liq.fill(0.95))
      .fromTo('.curtain-logo', { rotation: -180, scale: 0, opacity: 0 }, { rotation: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)' }, '-=.35')
      .fromTo('.curtain-label', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5 }, '<.1');
    unmountPage(); // give React back an untouched DOM before it swaps the route
    scrollToTarget(0, true);
    const { tl: heroTl } = await new Promise<{ tl: gsap.core.Timeline }>(resolve => {
      pending.current = resolve;
      router.push(url.pathname, { scroll: false });
    });
    await gsap.timeline()
      .to('.curtain-logo, .curtain-label', { y: -40, opacity: 0, duration: 0.35, ease: 'power2.in' }, '+=.15')
      .add(liq.drain(1.05), '<.1')
      .add(() => { heroTl.play(); }, '-=.55')
      .set(curtain, { visibility: 'hidden' })
      .set('.curtain-logo, .curtain-label', { clearProps: 'transform' });
    busy.current = false;
    if (url.hash) { history.replaceState(null, '', url.hash); setTimeout(() => scrollToTarget(url.hash), 300); }
  }, [router, scrollToTarget, unmountPage]);

  const api = useMemo<ExperienceApi>(() => ({ navigate, getLenis: () => lenis.current, getFx: () => fx.current }), [navigate]);

  return (
    <ExperienceContext.Provider value={api}>
      {!introDone && (
        <div id="intro" ref={introRef} aria-hidden="true">
          <div className="intro-stage">
            <img className="bean-half bean-l" src="/img/bean-left.webp" alt="" fetchPriority="high" />
            <img className="bean-half bean-r" src="/img/bean-right.webp" alt="" fetchPriority="high" />
          </div>
          <div className="intro-count"><span>0</span>%</div>
          <p className="intro-tag">Fuel your moment</p>
          <button className="intro-skip" type="button" tabIndex={-1}>Skip</button>
        </div>
      )}
      <div id="curtain" aria-hidden="true">
        <svg className="liq" ref={liqSvg} viewBox="0 0 100 100" preserveAspectRatio="none">
          <path fill="#6e3e25" />
          <path fill="#49291c" />
        </svg>
        <div className="curtain-inner">
          <Logo className="curtain-logo" />
          <span className="curtain-label" />
        </div>
      </div>
      <Nav menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <MobileMenu open={menuOpen} />
      {children}
      <Footer />
    </ExperienceContext.Provider>
  );
}

/* ------------------------------------------------------------------ helpers */
function toggleQa(item: HTMLElement, open: boolean) {
  const a = item.querySelector<HTMLElement>('.qa-a')!;
  item.classList.toggle('open', open);
  item.querySelector('button')!.setAttribute('aria-expanded', String(open));
  gsap.fromTo(a, { height: open ? 0 : a.offsetHeight }, { height: open ? 'auto' : 0, duration: 0.55, ease: 'power3.inOut', onComplete: () => ScrollTrigger.refresh() });
  if (open) gsap.from(a.querySelector('p'), { y: 14, opacity: 0, duration: 0.5, delay: 0.12 });
}

function filterGrid(btn: HTMLButtonElement) {
  const bar = btn.parentElement!, grid = bar.nextElementSibling!, f = btn.dataset.f!;
  bar.querySelectorAll('.chip').forEach(c => { c.classList.toggle('on', c === btn); c.setAttribute('aria-selected', String(c === btn)); });
  const items = Array.from(grid.children) as HTMLElement[];
  const state = Flip.getState(items);
  items.forEach(it => it.classList.toggle('hidden', !(f === 'all' || (it.dataset.cat ?? '').split('|').includes(f))));
  Flip.from(state, {
    duration: 0.7, ease: 'power3.inOut', absolute: true, scale: true, nested: true,
    onEnter: els => gsap.fromTo(els, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'power3.out' }),
    onLeave: els => gsap.to(els, { opacity: 0, scale: 0.8, duration: 0.4 }),
    onComplete: () => ScrollTrigger.refresh(),
  });
}
