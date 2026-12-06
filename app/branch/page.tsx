import type { Metadata } from 'next';
import { Branches } from '@/components/Cards';
import { Faq, InnerHero, Sec, SecTitle, Testimonial } from '@/components/Sections';

export const metadata: Metadata = { title: 'Branches' };

export default function Branch() {
  return (
    <main className="page" data-page="branch">
      <InnerHero a="Find your" b="perfect cafe" img="hero-branch" alt="Coffee bean with a location pin" />
      <Sec>
        <SecTitle a="Find your" b="perfect brew" />
        <Branches />
      </Sec>
      <Testimonial />
      <Faq />
    </main>
  );
}
