import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Posts } from '@/components/Cards';
import { Sec, SecTitle } from '@/components/Sections';
import { TLink } from '@/components/TLink';
import { POSTS, POUR_OVER } from '@/lib/data';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return POSTS.map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = POSTS.find(p => p.slug === slug);
  return { title: post?.title ?? 'Story' };
}

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const post = POSTS.find(p => p.slug === slug);
  if (!post) notFound();
  const full = slug === POSTS[0].slug;
  const words = post.title.split(' ');
  const cut = Math.ceil(words.length / 2);
  const more = POSTS.filter(p => p.slug !== slug).slice(0, 3);

  return (
    <main className="page" data-page="article">
      <div className="read-progress"><i /></div>
      <section className="hero hero-article">
        <img className="h-splash h-splash-l" src="/img/splash-left.webp" alt="" />
        <img className="h-splash h-splash-r" src="/img/splash-right.webp" alt="" />
        <div className="meta"><span>{post.cat}</span><span>{post.date}</span></div>
        <h1 className="hero-title" data-hero-title="">{words.slice(0, cut).join(' ')}<br />{words.slice(cut).join(' ')}</h1>
      </section>
      <article className="article">
        <figure className="article-fig">
          <img src={full ? '/img/article-main.webp' : `/img/blog-${post.img}.webp`} alt="" />
        </figure>
        <div className="prose">
          {full ? (
            POUR_OVER.map(s => (
              <div key={s.h}><h2>{s.h}</h2><p>{s.p}</p></div>
            ))
          ) : (
            <>
              <h2>Full story brewing</h2>
              <p>This article is still being written. Meanwhile, our pour-over guide walks you through beans, ratio, grind and pouring technique step by step.</p>
              <p style={{ marginTop: 24 }}><TLink className="btn btn-yellow" href={`/blog/${POSTS[0].slug}`}><span>Read the pour-over guide</span></TLink></p>
            </>
          )}
        </div>
      </article>
      <Sec>
        <SecTitle a="Discover more" b="coffee stories" />
        <Posts items={more} />
      </Sec>
    </main>
  );
}
