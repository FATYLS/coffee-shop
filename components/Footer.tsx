import { RIBBON_FOOT } from '@/lib/data';
import { Ribbon } from './Ribbon';
import { TLink } from './TLink';

const SOCIAL = [
  ['https://facebook.com', 'Facebook'],
  ['https://instagram.com', 'Instagram'],
  ['https://x.com', 'X (Twitter)'],
  ['https://tiktok.com', 'TikTok'],
];

export function Footer() {
  return (
    <footer className="foot">
      <Ribbon id="rib-foot" className="ribbon-foot" viewBox="0 0 1440 300" strokeWidth={80} dy={13}
        d="M-60 290 C 160 150, 330 60, 560 70 S 820 190, 1020 170 S 1330 60, 1500 -20" text={RIBBON_FOOT} />
      <div className="foot-main">
        <nav className="foot-col" aria-label="Footer">
          {[['/#about', 'About'], ['/menu', 'Menu'], ['/branch', 'Branch'], ['/blog', 'Blog']].map(([href, label]) => (
            <TLink key={href} href={href}><span data-text={label}>{label}</span></TLink>
          ))}
        </nav>
        <div className="foot-cup" data-cursor="Splash!">
          <img src="/img/footer-cup.webp" alt="Coffee takeaway cup with splashes" />
        </div>
        <nav className="foot-col right" aria-label="Social">
          {SOCIAL.map(([href, label]) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer"><span data-text={label}>{label}</span></a>
          ))}
        </nav>
      </div>
      <div className="foot-bar">
        <span>© 2026 Coffee shop. All rights reserved.</span>
        <div>
          <TLink href="/">Privacy policy</TLink>
          <TLink href="/">Terms &amp; conditions</TLink>
          <TLink href="/">Cookie policy</TLink>
        </div>
      </div>
      <div className="giant" aria-hidden="true">
        {'COFFEE'.split('').map((l, i) => <span key={i}>{l}</span>)}
      </div>
    </footer>
  );
}
