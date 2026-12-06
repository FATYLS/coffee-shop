/**
 * Coffee — FX engine (client only)
 * particles (beans, drops, grounds) · custom cursor · WebGL "crema" shader ·
 * liquid page transition · bean rain with physics · 3D tilt · scroll-velocity skew · proximity lift
 */
import { gsap } from 'gsap';

type Kind = 'bean' | 'drop' | 'ground';
type Particle = { x: number; y: number; vx: number; vy: number; r: number; vr: number; g: number; k: Kind; t: number; life: number; img: HTMLCanvasElement; c: string; s: number };
export type BurstOptions = { count?: number; kinds?: Kind[]; power?: number; angle?: number; spread?: number; size?: [number, number]; gravity?: number; life?: number };
export type Crema = { attach(host: HTMLElement | null): void };
export type Liquid = { fill(dur?: number): gsap.core.Tween; drain(dur?: number): gsap.core.Tween };
export type BeanRain = { setActive(v: boolean): void; clear(): void; destroy(): void };
export type FX = ReturnType<typeof createFX>;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]): T => a[(Math.random() * a.length) | 0];

export function createFX() {
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const disposers: (() => void)[] = [];
  const listen = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void, opts?: AddEventListenerOptions) => {
    window.addEventListener(type, fn, opts);
    disposers.push(() => window.removeEventListener(type, fn, opts));
  };
  const onTick = (fn: gsap.TickerCallback) => { gsap.ticker.add(fn); disposers.push(() => gsap.ticker.remove(fn)); };

  /* ---------------------------------------------------------------- sprites */
  const sprite = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d')!);
    return c;
  };
  const TONES = [['#a8653a', '#5b2f17', '#2a1308'], ['#8c4f2b', '#4a2410', '#200d05'], ['#b97a48', '#6a391c', '#311708']];
  const BEANS = TONES.map(t => sprite(64, 64, c => {
    c.translate(32, 32);
    const w = 19, h = 28;
    const g = c.createRadialGradient(-7, -10, 2, 0, 0, 32);
    g.addColorStop(0, t[0]); g.addColorStop(0.55, t[1]); g.addColorStop(1, t[2]);
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(18,7,2,.9)'; c.lineWidth = 3.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -h * 0.84); c.bezierCurveTo(w * 0.6, -h * 0.3, -w * 0.6, h * 0.3, 0, h * 0.84); c.stroke();
    c.strokeStyle = 'rgba(255,220,180,.18)'; c.lineWidth = 2;
    c.beginPath(); c.ellipse(-5, -6, w * 0.55, h * 0.6, -0.3, Math.PI * 1.1, Math.PI * 1.6); c.stroke();
  }));
  const DROP = sprite(32, 32, c => {
    const g = c.createRadialGradient(12, 11, 1, 16, 16, 15);
    g.addColorStop(0, '#ffd59a'); g.addColorStop(0.35, '#d0802f'); g.addColorStop(1, 'rgba(110,50,15,.9)');
    c.fillStyle = g; c.beginPath(); c.arc(16, 16, 14, 0, Math.PI * 2); c.fill();
  });

  /* ---------------------------------------------------------------- particles */
  const cv = document.createElement('canvas');
  cv.className = 'fx-canvas';
  const ctx = cv.getContext('2d')!;
  document.body.append(cv);
  disposers.push(() => cv.remove());
  let W = 0, H = 0, running = false;
  let parts: Particle[] = [];
  const resize = () => { W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; };
  resize();
  listen('resize', resize);

  const tick: gsap.TickerCallback = (_t, dtMs) => {
    const dt = Math.min(dtMs, 40) / 1000;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.t += dt; p.vx *= 1 - 0.9 * dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      if (p.t > p.life || p.y > H + 80) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, (p.life - p.t) / 0.5);
      if (p.k === 'ground') { ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s); continue; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      if (p.k === 'bean') ctx.drawImage(p.img, -p.s / 2, -p.s / 2, p.s, p.s);
      else {
        const st = 1 + Math.min(Math.hypot(p.vx, p.vy) / 900, 1.4);
        ctx.rotate(Math.atan2(p.vy, p.vx) - p.r);
        ctx.drawImage(DROP, (-p.s * st) / 2, -p.s / 2, p.s * st, p.s);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (!parts.length) { running = false; gsap.ticker.remove(tick); ctx.clearRect(0, 0, W, H); }
  };
  disposers.push(() => gsap.ticker.remove(tick));

  function burst(x: number, y: number, o: BurstOptions = {}) {
    if (REDUCE) return;
    const { count = 20, kinds = ['bean', 'drop'], power = 900, angle = -90, spread = 140, size = [14, 30], gravity = 2000, life = 2.4 } = o;
    for (let i = 0; i < count; i++) {
      const k = pick(kinds), a = ((angle + (Math.random() - 0.5) * spread) * Math.PI) / 180, v = power * rand(0.3, 1.05);
      parts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(0, 6.28), vr: rand(-12, 12), g: gravity,
        k, t: 0, life: life * rand(0.7, 1.1), img: pick(BEANS), c: pick(['#2a1308', '#3d1d0c', '#5b2f17']),
        s: k === 'ground' ? rand(2, 4.5) : k === 'drop' ? rand(size[0] * 0.4, size[1] * 0.45) : rand(size[0], size[1]),
      });
    }
    if (parts.length > 600) parts.splice(0, parts.length - 600);
    if (!running) { running = true; gsap.ticker.add(tick); }
  }

  /* ---------------------------------------------------------------- custom cursor */
  function cursor() {
    if (!FINE || REDUCE) return;
    const root = document.createElement('div');
    root.className = 'cursor off';
    root.innerHTML = '<div class="cur-ring"><i class="cur-shape"></i><b class="cur-label"></b></div><div class="cur-dot"></div>';
    document.body.append(root);
    document.documentElement.classList.add('has-cursor');
    disposers.push(() => { root.remove(); document.documentElement.classList.remove('has-cursor'); });
    const ring = root.querySelector<HTMLElement>('.cur-ring')!;
    const shape = root.querySelector<HTMLElement>('.cur-shape')!;
    const label = root.querySelector<HTMLElement>('.cur-label')!;
    const dot = root.querySelector<HTMLElement>('.cur-dot')!;
    let mx = -100, my = -100, rx = -100, ry = -100, labelled = false;
    listen('pointermove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`; root.classList.remove('off'); }, { passive: true });
    const leave = () => root.classList.add('off');
    document.addEventListener('pointerleave', leave);
    disposers.push(() => document.removeEventListener('pointerleave', leave));
    listen('pointerdown', () => root.classList.add('down'));
    listen('pointerup', () => root.classList.remove('down'));
    const over = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!t?.closest) return;
      const lab = t.closest<HTMLElement>('[data-cursor]');
      const link = t.closest('a,button,select,label,.chip,[data-magnetic]');
      labelled = !!lab;
      root.classList.toggle('label', labelled);
      root.classList.toggle('link', !lab && !!link);
      if (lab) label.textContent = lab.dataset.cursor ?? '';
    };
    document.addEventListener('pointerover', over);
    disposers.push(() => document.removeEventListener('pointerover', over));
    onTick(() => {
      const nx = rx + (mx - rx) * 0.2, ny = ry + (my - ry) * 0.2, dx = nx - rx, dy = ny - ry;
      rx = nx; ry = ny;
      const sp = labelled ? 0 : Math.min(Math.hypot(dx, dy) / 60, 0.55);
      ring.style.transform = `translate(${rx}px,${ry}px)`;
      shape.style.transform = `rotate(${Math.atan2(dy, dx)}rad) scale(${1 + sp},${1 - sp * 0.45})`;
    });
  }

  /* ---------------------------------------------------------------- WebGL crema */
  function crema(): Crema {
    const c = document.createElement('canvas');
    c.className = 'crema';
    const gl = REDUCE ? null : c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return { attach() {} };
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform float k;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
      void main(){
        vec2 uv=gl_FragCoord.xy/r; float asp=r.x/r.y; vec2 p=uv*vec2(asp,1.)*2.;
        vec2 mp=m*vec2(asp,1.)*2.; float d=distance(p,mp);
        float a=exp(-d*d*3.)*(1.2+k*5.); mat2 rot=mat2(cos(a),-sin(a),sin(a),cos(a)); p=mp+rot*(p-mp);
        vec2 q=vec2(fbm(p+t*.06),fbm(p+vec2(5.2,1.3)-t*.05));
        vec2 w=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*.04),fbm(p+3.*q+vec2(8.3,2.8)-t*.03));
        float f=fbm(p+3.2*w);
        vec3 dark=vec3(.19,.095,.06),base=vec3(.286,.161,.110),cara=vec3(.56,.32,.16),cream=vec3(.80,.56,.34);
        vec3 col=mix(dark,base,smoothstep(.18,.55,f));
        col=mix(col,cara,smoothstep(.58,.9,f)*.42);
        col=mix(col,cream,smoothstep(.82,1.,f)*.22*(.6+k));
        col*=1.-.35*pow(length(uv-.5)*1.25,2.);
        col+=(h(gl_FragCoord.xy+fract(t))-.5)*.025;
        gl_FragColor=vec4(col,1.);}`;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return { attach() {} };
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const ur = gl.getUniformLocation(pr, 'r'), ut = gl.getUniformLocation(pr, 't'), um = gl.getUniformLocation(pr, 'm'), uk = gl.getUniformLocation(pr, 'k');
    let host: HTMLElement | null = null, vis = false, mx = 0.5, my = 0.5, tx = 0.5, ty = 0.45, k = 0, lastX = 0, lastY = 0;
    const io = new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; });
    disposers.push(() => { io.disconnect(); c.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); });
    const size = () => {
      if (!host) return;
      const b = host.getBoundingClientRect();
      c.width = Math.max(2, (b.width * 0.55) | 0); c.height = Math.max(2, (b.height * 0.55) | 0);
      gl.viewport(0, 0, c.width, c.height);
    };
    listen('resize', size);
    listen('pointermove', e => {
      if (!host || !vis) return;
      const b = host.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width; ty = 1 - (e.clientY - b.top) / b.height;
      k = Math.min(1, k + Math.hypot(e.clientX - lastX, e.clientY - lastY) / 400);
      lastX = e.clientX; lastY = e.clientY;
    }, { passive: true });
    onTick(time => {
      if (!host || !vis) return;
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06; k *= 0.96;
      gl.uniform2f(ur, c.width, c.height); gl.uniform1f(ut, time); gl.uniform2f(um, mx, my); gl.uniform1f(uk, k);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
    return {
      attach(h) {
        if (host) io.unobserve(host);
        host = h;
        if (!h) { c.remove(); return; }
        h.prepend(c); io.observe(h); size();
      },
    };
  }

  /* ---------------------------------------------------------------- liquid transition */
  function liquid(svg: SVGSVGElement): Liquid {
    const [back, front] = Array.from(svg.querySelectorAll('path'));
    const st = { lvl: -0.2 };
    const wave = (lvl: number, ph: number, amp: number) => {
      let d = 'M0 100 L0 ' + (100 - lvl * 100 + Math.sin(ph) * amp).toFixed(2);
      for (let x = 2; x <= 100; x += 2) d += ` L${x} ${(100 - lvl * 100 + Math.sin(x * 0.09 + ph) * amp + Math.sin(x * 0.23 - ph * 1.3) * amp * 0.4).toFixed(2)}`;
      return d + ' L100 100 Z';
    };
    const render = () => {
      const t = performance.now() / 1000, amp = 1.5 + 5 * Math.sin(Math.max(0, Math.min(1, st.lvl)) * Math.PI);
      back.setAttribute('d', wave(st.lvl + 0.07, t * 3.2 + 1.5, amp * 1.2));
      front.setAttribute('d', wave(st.lvl, t * 3.8, amp));
    };
    render();
    return {
      fill: (dur = 0.95) => gsap.fromTo(st, { lvl: -0.2 }, { lvl: 1.25, duration: dur, ease: 'power2.inOut', onUpdate: render }),
      drain: (dur = 1.05) => gsap.fromTo(st, { lvl: 1.25 }, { lvl: -0.2, duration: dur, ease: 'power3.inOut', onUpdate: render }),
    };
  }

  /* ---------------------------------------------------------------- bean rain */
  function beanRain(host: HTMLElement): BeanRain {
    if (REDUCE) return { setActive() {}, clear() {}, destroy() {} };
    const c = document.createElement('canvas');
    c.className = 'bean-rain';
    host.prepend(c);
    const g = c.getContext('2d')!;
    type Bean = { x: number; y: number; vx: number; vy: number; r: number; vr: number; s: number; img: HTMLCanvasElement; rest: boolean };
    let w = 0, h = 0, beans: Bean[] = [], active = false, vis = false, mx = -999, my = -999, acc = 0;
    const size = () => { const b = host.getBoundingClientRect(); w = b.width; h = b.height; c.width = w * DPR; c.height = h * DPR; };
    size();
    const io = new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; });
    io.observe(host);
    const onMove = (e: PointerEvent) => { const b = c.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; };
    host.addEventListener('pointermove', onMove);
    window.addEventListener('resize', size);
    const step: gsap.TickerCallback = (_t, dtMs) => {
      if (!vis) return;
      const dt = Math.min(dtMs, 40) / 1000;
      if (active && beans.length < 110) {
        acc += dt * 26;
        while (acc > 1) { acc--; beans.push({ x: rand(20, w - 20), y: -40, vx: rand(-40, 40), vy: rand(0, 200), r: rand(0, 6.28), vr: rand(-6, 6), s: rand(22, 40), img: pick(BEANS), rest: false }); }
      }
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
      g.clearRect(0, 0, w, h);
      const floor = h - 8;
      for (const b of beans) {
        const dx = b.x - mx, dy = b.y - my, d = Math.hypot(dx, dy);
        if (d < 130) { const f = (1 - d / 130) * 2600 * dt; b.vx += (dx / (d || 1)) * f; b.vy += (dy / (d || 1)) * f; b.rest = false; b.vr += rand(-4, 4); }
        if (!b.rest) {
          b.vy += 1700 * dt; b.vx *= 1 - 0.6 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
          if (b.y > floor - b.s * 0.25) {
            b.y = floor - b.s * 0.25; b.vy *= -0.32; b.vx *= 0.7; b.vr *= 0.6;
            if (Math.abs(b.vy) < 60) { b.vy = 0; b.rest = Math.abs(b.vx) < 8; }
          }
          if (b.x < 10 || b.x > w - 10) { b.vx *= -0.6; b.x = Math.max(10, Math.min(w - 10, b.x)); }
        }
        g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.drawImage(b.img, -b.s / 2, -b.s / 2, b.s, b.s); g.restore();
      }
    };
    gsap.ticker.add(step);
    return {
      setActive(v) { active = v; },
      clear() { beans = []; },
      destroy() { gsap.ticker.remove(step); io.disconnect(); host.removeEventListener('pointermove', onMove); window.removeEventListener('resize', size); c.remove(); },
    };
  }

  /* ---------------------------------------------------------------- 3D tilt + glare */
  function tilt(cards: HTMLElement[]) {
    if (!FINE || REDUCE) return () => {};
    const offs = cards.map(card => {
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.7, ease: 'power3' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.7, ease: 'power3' });
      const enter = () => gsap.set(card, { transformPerspective: 900 });
      const move = (e: PointerEvent) => {
        const b = card.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
        ry((px - 0.5) * 14); rx(-(py - 0.5) * 11);
        card.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      };
      const leave = () => { rx(0); ry(0); };
      card.addEventListener('pointerenter', enter); card.addEventListener('pointermove', move); card.addEventListener('pointerleave', leave);
      return () => { card.removeEventListener('pointerenter', enter); card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); };
    });
    return () => offs.forEach(f => f());
  }

  /* ---------------------------------------------------------------- scroll-velocity skew */
  let skewEls: HTMLElement[] = [], skew = 0;
  function skewLoop(getVel: () => number) {
    if (REDUCE) return;
    onTick(() => {
      const target = gsap.utils.clamp(-6, 6, getVel() * -0.18);
      skew += (target - skew) * 0.1;
      if (Math.abs(skew) < 0.005 && !target) return;
      const v = `skewY(${skew.toFixed(3)}deg)`;
      for (const e of skewEls) e.style.transform = v;
    });
  }

  /* ---------------------------------------------------------------- proximity lift */
  function proximity(els: Element[], area: HTMLElement, { radius = 240, y = -40, scale = 0.2, rot = 8 } = {}) {
    if (!FINE || REDUCE || !els.length) return () => {};
    const q = els.map(e => ({
      e,
      y: gsap.quickTo(e, 'y', { duration: 0.7, ease: 'power3' }),
      s: gsap.quickTo(e, 'scale', { duration: 0.7, ease: 'power3' }),
      r: gsap.quickTo(e, 'rotationZ', { duration: 0.7, ease: 'power3' }),
    }));
    const move = (ev: PointerEvent) => q.forEach(o => {
      const b = o.e.getBoundingClientRect(), dx = ev.clientX - (b.left + b.width / 2), d = Math.hypot(dx, ev.clientY - (b.top + b.height / 2));
      const f = Math.max(0, 1 - d / radius) ** 2;
      o.y(y * f); o.s(1 + scale * f); o.r(-Math.sign(dx) * rot * f);
    });
    const leave = () => q.forEach(o => { o.y(0); o.s(1); o.r(0); });
    area.addEventListener('pointermove', move);
    area.addEventListener('pointerleave', leave);
    return () => { area.removeEventListener('pointermove', move); area.removeEventListener('pointerleave', leave); };
  }

  return {
    REDUCE, FINE, burst, cursor, crema, liquid, beanRain, tilt, proximity, skewLoop,
    setSkew(els: HTMLElement[]) { skewEls.forEach(e => (e.style.transform = '')); skewEls = els; },
    destroy() { disposers.forEach(d => d()); parts = []; },
  };
}
