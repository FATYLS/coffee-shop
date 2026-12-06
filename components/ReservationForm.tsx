'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { gsap } from 'gsap';
import { BRANCHES, DRINKS, SEATING, TIMES } from '@/lib/data';
import { useExperience } from './context';

const RULES: Record<string, (v: string) => boolean> = {
  name: v => v.trim().length > 1,
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  phone: v => v.replace(/\D/g, '').length >= 6,
  location: Boolean,
  date: Boolean,
  time: Boolean,
};

const today = () => {
  const d = new Date(), p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export function ReservationForm() {
  const { getLenis } = useExperience();
  const form = useRef<HTMLFormElement>(null);
  const modal = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [summary, setSummary] = useState<string | null>(null);
  const [minDate, setMinDate] = useState<string>();

  useEffect(() => setMinDate(today()), []);

  useEffect(() => {
    if (!summary || !modal.current) return;
    getLenis()?.stop();
    const m = modal.current;
    gsap.timeline()
      .from(m, { opacity: 0, duration: 0.3 })
      .from(m.querySelector('.modal-card'), { y: 60, scale: 0.85, opacity: 0, duration: 0.6, ease: 'back.out(1.6)' }, '<')
      .from(m.querySelector('.modal-card img'), { y: -140, rotation: -25, duration: 0.9, ease: 'bounce.out' }, '<.1');
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summary]);

  const close = () => {
    if (!modal.current) return;
    gsap.to(modal.current, { opacity: 0, duration: 0.3, onComplete: () => { setSummary(null); form.current?.reset(); } });
    getLenis()?.start();
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? '');
    const bad = Object.keys(RULES).filter(k => !RULES[k](get(k)));
    setErrors(bad);
    if (bad.length) {
      const flds = bad.map(k => form.current!.querySelector(`[name="${k}"]`)!.closest('.fld')!);
      gsap.fromTo(flds, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1,.3)' });
      (form.current!.querySelector(`[name="${bad[0]}"]`) as HTMLElement).focus();
      return;
    }
    const when = new Date(get('date') + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    setSummary(`${get('name')}, ${get('location')} — ${when} at ${get('time')}${get('coffee') ? ' · ' + get('coffee') : ''}${get('seating') ? ' · ' + get('seating') : ''}.`);
  };

  const err = (k: string) => (errors.includes(k) ? ' err' : '');
  const clear = (k: string) => errors.includes(k) && setErrors(errors.filter(x => x !== k));

  return (
    <>
      <form className="resa" id="resa" ref={form} noValidate onSubmit={submit}>
        <label className={`fld${err('name')}`}><span>Your name</span><input name="name" required autoComplete="name" placeholder="Enter your full name" onInput={() => clear('name')} /></label>
        <label className={`fld${err('email')}`}><span>Email address</span><input name="email" type="email" required autoComplete="email" placeholder="Enter your email address" onInput={() => clear('email')} /></label>
        <label className={`fld${err('phone')}`}><span>Phone number</span><input name="phone" type="tel" required autoComplete="tel" placeholder="Enter your phone number" onInput={() => clear('phone')} /></label>
        <label className={`fld${err('location')}`}><span>Select cafe location</span>
          <select name="location" required defaultValue="" onChange={() => clear('location')}>
            <option value="">Choose your preferred location</option>
            {BRANCHES.map(b => <option key={b.name}>{b.name}</option>)}
          </select>
        </label>
        <label className={`fld${err('date')}`}><span>Reservation date</span><input name="date" type="date" required min={minDate} onInput={() => clear('date')} /></label>
        <label className={`fld${err('time')}`}><span>Reservation time</span>
          <select name="time" required defaultValue="" onChange={() => clear('time')}>
            <option value="">Choose your preferred time</option>
            {TIMES.map(t => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="fld"><span>Coffee name</span>
          <select name="coffee" defaultValue="">
            <option value="">Select your coffee</option>
            {DRINKS.map(d => <option key={d.name}>{d.name}</option>)}
          </select>
        </label>
        <label className="fld"><span>Seating preference</span>
          <select name="seating" defaultValue="">
            <option value="">Choose your seating preference</option>
            {SEATING.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="fld fld-full"><span>Reservation notes</span><textarea name="notes" rows={6} placeholder="Add any additional details for your reservation..." /></label>
        <button className="btn btn-yellow btn-block" type="submit"><span>Reserve my table</span></button>
        <p className="form-note" aria-live="polite">{errors.length ? 'Please complete the highlighted fields.' : ''}</p>
      </form>

      {summary && (
        <div className="modal" ref={modal} role="dialog" aria-modal="true" aria-labelledby="rm-title" onClick={e => { if (e.target === e.currentTarget) close(); }}>
          <div className="modal-card">
            <img src="/img/footer-cup.webp" alt="" />
            <h3 id="rm-title">Your table request is ready</h3>
            <p className="rm-sum">{summary}</p>
            <p className="rm-note">Demo form — it isn&apos;t connected to a booking system yet, so nothing was sent.</p>
            <button className="btn btn-yellow" type="button" onClick={close} autoFocus><span>Done</span></button>
          </div>
        </div>
      )}
    </>
  );
}
