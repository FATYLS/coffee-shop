import type { Metadata } from 'next';
import { Branches, Drinks } from '@/components/Cards';
import { Chips, Faq, InnerHero, Sec, SecTitle, Testimonial } from '@/components/Sections';
import { DRINK_FILTERS } from '@/lib/data';

export const metadata: Metadata = { title: 'Menu' };

export default function Menu() {
  return (
    <main className="page" data-page="menu">
      <InnerHero a="Crafted for" b="coffee lovers" img="hero-menu" alt="Takeaway cup resting on a giant coffee bean" />
      <Sec>
        <SecTitle a="Find your" b="perfect brew" />
        <Chips items={DRINK_FILTERS} label="Filter drinks" />
        <Drinks />
      </Sec>
      <Sec>
        <SecTitle a="Find your" b="perfect brew" />
        <Branches count={2} />
      </Sec>
      <Testimonial />
      <Faq />
    </main>
  );
}
