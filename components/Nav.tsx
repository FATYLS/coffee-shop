'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { TLink } from './TLink';
import { Logo } from './Sprites';

const LINKS = [
  { href: '/#about', label: 'About', match: '' },
  { href: '/menu', label: 'Menu', match: '/menu' },
  { href: '/branch', label: 'Branch', match: '/branch' },
  { href: '/blog', label: 'Blog', match: '/blog' },
];

export function Nav({ menuOpen, setMenuOpen }: { menuOpen: boolean; setMenuOpen: (v: boolean) => void }) {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  const menuRef = useRef(menuOpen);
  menuRef.current = menuOpen;

  // solid on scroll, hides while scrolling down
  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY, nav = ref.current;
      if (!nav) return;
      nav.classList.toggle('scrolled', y > 40);
      nav.classList.toggle('hide', y > last && y > 320 && !menuRef.current);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="nav" id="nav" ref={ref}>
      <TLink className="logo" href="/" aria-label="Coffee — home">
        <Logo />
        <span>Coffee</span>
      </TLink>
      <nav className="nav-links" aria-label="Main">
        {LINKS.map(l => (
          <TLink key={l.href} href={l.href} className={l.match && pathname.startsWith(l.match) ? 'on' : undefined}>
            <span data-text={l.label}>{l.label}</span>
          </TLink>
        ))}
      </nav>
      <TLink className="btn btn-yellow nav-cta" href="/reservation" data-magnetic="">
        <span>Reservation</span>
      </TLink>
      <button className="burger" type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
        <i />
        <i />
      </button>
    </header>
  );
}

export function MobileMenu({ open }: { open: boolean }) {
  return (
    <div className="mmenu" id="mmenu" aria-hidden={!open}>
      <nav>
        {[['/', 'Home'], ['/#about', 'About'], ['/menu', 'Menu'], ['/branch', 'Branch'], ['/blog', 'Blog'], ['/reservation', 'Reservation']].map(([href, label]) => (
          <TLink key={href} href={href} tabIndex={open ? 0 : -1}>
            {label}
          </TLink>
        ))}
      </nav>
    </div>
  );
}
