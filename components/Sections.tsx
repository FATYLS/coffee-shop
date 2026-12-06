import type { ReactNode } from 'react';
import { FAQ } from '@/lib/data';

/** Two-line section title, split into words and revealed on scroll. */
export function SecTitle({ a, b, cream }: { a: string; b: string; cream?: boolean }) {
  return <h2 className={`sec-title${cream ? ' cream' : ''}`} data-split="">{a}<br />{b}</h2>;
}

export function Sec({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`sec ${className}`}>{children}</section>;
}

export function InnerHero({ a, b, img, alt }: { a: string; b: string; img: string; alt: string }) {
  return (
    <section className="hero hero-inner">
      <h1 className="hero-title" data-hero-title="">{a}<br />{b}</h1>
      <div className="hero-visual"><img src={`/img/${img}.webp`} alt={alt} /></div>
    </section>
  );
}

export function Testimonial() {
  return (
    <Sec className="loved">
      <SecTitle a="Loved by" b="coffee lovers" />
      <div className="testi">
        <img src="/img/testimonial.webp" alt="Customer review on a wooden board" loading="lazy" />
        <p className="testi-text">“The quality is impressive. From smooth espresso to handcrafted lattes, every cup reflects care. The staff is friendly and welcoming.” — Sebastian Kingsley, remote professional</p>
      </div>
    </Sec>
  );
}

export function Faq() {
  return (
    <Sec className="faq">
      <SecTitle a="Everything you" b="need to know" />
      <div className="faq-list">
        {FAQ.map(([q, a], i) => (
          <div className={`qa${i ? '' : ' open'}`} key={q}>
            <button type="button" aria-expanded={!i}>
              {q}
              <svg aria-hidden="true"><use href="#arrow-down" /></svg>
            </button>
            <div className="qa-a"><p>{a}</p></div>
          </div>
        ))}
      </div>
    </Sec>
  );
}

export function Chips({ items, label }: { items: { id: string; label: string }[]; label: string }) {
  return (
    <div className="chips" role="tablist" aria-label={label}>
      {items.map((c, i) => (
        <button key={c.id} type="button" role="tab" aria-selected={!i} className={`chip${i ? '' : ' on'}`} data-f={c.id}>{c.label}</button>
      ))}
    </div>
  );
}
