import { BRANCHES, CHEFS, DRINKS, POSTS, type Branch, type Drink, type Post } from '@/lib/data';
import { TLink } from './TLink';

export function DrinkCard({ d }: { d: Drink }) {
  return (
    <article className="drink" data-cat={d.cats.join('|')} data-cursor="Taste">
      <div className="drink-img"><img src={`/img/drink-${d.img}.webp`} alt={d.name} loading="lazy" /></div>
      <div className="drink-row"><h3>{d.name}</h3><span className="price">${d.price.toFixed(2)}</span></div>
    </article>
  );
}

export function Drinks({ count = DRINKS.length }: { count?: number }) {
  return <div className="drinks">{DRINKS.slice(0, count).map(d => <DrinkCard key={d.img} d={d} />)}</div>;
}

export function BranchCard({ b }: { b: Branch }) {
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address.join(' '))}`;
  return (
    <article className="branch">
      <div className="branch-img" data-cursor="Visit"><img src={`/img/branch-${b.img}.webp`} alt={`${b.name} interior`} loading="lazy" /></div>
      <div className="branch-head">
        <h3>{b.name}</h3>
        <a className="btn btn-yellow" data-magnetic="" target="_blank" rel="noopener noreferrer" href={maps}><span>Get directions</span></a>
      </div>
      <div className="branch-info">
        <div>{b.address[0]}<br />{b.address[1]}</div>
        <div>Monday – Sunday<br />{b.hours}</div>
      </div>
    </article>
  );
}

export function Branches({ count = BRANCHES.length }: { count?: number }) {
  return <div className="branches">{BRANCHES.slice(0, count).map(b => <BranchCard key={b.img} b={b} />)}</div>;
}

export function PostCard({ p }: { p: Post }) {
  return (
    <TLink className="post" href={`/blog/${p.slug}`} data-cat={p.cat} data-cursor="Read">
      <div className="post-img"><img src={`/img/blog-${p.img}.webp`} alt="" loading="lazy" /></div>
      <div className="meta"><span>{p.cat}</span><span>{p.date}</span></div>
      <h3>{p.title}</h3>
    </TLink>
  );
}

export function Posts({ items = POSTS }: { items?: Post[] }) {
  return <div className="posts">{items.map(p => <PostCard key={p.slug} p={p} />)}</div>;
}

export function Chefs() {
  return (
    <div className="chefs">
      {CHEFS.map(([n, r], i) => (
        <figure className="chef" key={i} data-cursor="Hello!">
          <img src={`/img/chef-${i + 1}.webp`} alt={n} loading="lazy" />
          <figcaption><strong>{n}</strong><span>{r}</span></figcaption>
        </figure>
      ))}
    </div>
  );
}
