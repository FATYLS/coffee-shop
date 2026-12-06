import { TLink } from '@/components/TLink';

export default function NotFound() {
  return (
    <main className="page" data-page="notfound">
      <section className="hero hero-inner" style={{ justifyContent: 'center', gap: 28 }}>
        <h1 className="hero-title" data-hero-title="">Spilled<br />the beans</h1>
        <TLink className="btn btn-yellow" href="/" data-magnetic=""><span>Back home</span></TLink>
      </section>
    </main>
  );
}
