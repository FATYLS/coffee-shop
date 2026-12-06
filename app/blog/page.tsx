import type { Metadata } from 'next';
import { Chefs, Posts } from '@/components/Cards';
import { Chips, Faq, InnerHero, Sec, SecTitle } from '@/components/Sections';
import { POST_FILTERS } from '@/lib/data';

export const metadata: Metadata = { title: 'Blog' };

export default function Blog() {
  return (
    <main className="page" data-page="blog">
      <InnerHero a="Stories behind" b="every brew" img="hero-blog" alt="Two beans pouring ground coffee into a cup" />
      <Sec>
        <SecTitle a="Discover the" b="coffee world" />
        <Chips items={POST_FILTERS.map(f => ({ id: f, label: f === 'all' ? 'All' : f }))} label="Filter stories" />
        <Posts />
      </Sec>
      <Sec>
        <SecTitle a="Meet the" b="brew masters" />
        <Chefs />
      </Sec>
      <Faq />
    </main>
  );
}
