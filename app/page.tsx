import { Ribbon } from '@/components/Ribbon';
import { Branches, Drinks, Posts } from '@/components/Cards';
import { Faq, Sec, SecTitle, Testimonial } from '@/components/Sections';
import { TLink } from '@/components/TLink';
import { Logo } from '@/components/Sprites';
import { POSTS, RIBBON_TEXT } from '@/lib/data';

const Words = ({ text }: { text: string }) => (
  <>{text.split(/(\s+)/).map((w, i) => (/^\s+$/.test(w) || !w ? w : <span className="w" key={i}>{w}</span>))}</>
);

const BAND_A = ['Fresh', 'Bold', 'Handcrafted', 'Fresh', 'Bold', 'Handcrafted'];
const BAND_B = ['Fuel your moment', 'Fuel your moment', 'Fuel your moment'];

export default function Home() {
  return (
    <main className="page" data-page="home">
      <section className="hero hero-home">
        <img className="h-splash h-splash-l" src="/img/splash-left.webp" alt="" />
        <img className="h-splash h-splash-r" src="/img/splash-right.webp" alt="" />
        <h1 className="hero-title" data-hero-title="">Your daily<br />coffee ritual</h1>
        <div className="cups">
          <div className="cup-wrap cw1"><img className="cup" src="/img/cup-tilt.webp" alt="" /></div>
          <div className="cup-wrap cw3"><img className="cup" src="/img/cup-tilt.webp" alt="" /></div>
          <Ribbon id="rib-hero" className="ribbon-hero" viewBox="0 0 1440 420" strokeWidth={66} dy={12}
            d="M-80 470 C 220 400, 430 270, 720 300 S 1200 320, 1520 130" text={RIBBON_TEXT} />
          <div className="cup-wrap cw2"><img className="cup" src="/img/cup-tilt.webp" alt="Takeaway cup with the Coffee “Fuel your moment” print" /></div>
        </div>
      </section>

      <section className="statement" id="about">
        <p className="stmt">
          <Words text="At Coffee Shop, every " />
          <span className="pill"><img src="/img/pill-bean.webp" alt="" /></span>
          <Words text=" cup is crafted from selected beans. Great coffee is more than a " />
          <span className="pill"><img src="/img/pill-cups.webp" alt="" /></span>
          <Words text=" moment to pause, connect, and enjoy life." />
        </p>
        <div className="cupword" data-cursor="Sip"><img src="/img/cup-word.webp" alt="A cup standing inside the word CUP" /></div>
      </section>

      <Sec className="brew">
        <SecTitle a="Find your" b="perfect brew" />
        <Drinks count={6} />
        <div className="center"><TLink className="btn btn-yellow" href="/menu" data-magnetic=""><span>Explore menu</span></TLink></div>
      </Sec>

      <section className="bigtype" aria-hidden="true">
        <div className="bt-row">{BAND_A.map((w, i) => <Band key={i} w={w} />)}</div>
        <div className="bt-row bt-outline">{BAND_B.map((w, i) => <Band key={i} w={w} />)}</div>
      </section>

      <section className="every">
        <img className="ev-splash ev-splash-tr" src="/img/splash-right.webp" alt="" />
        <img className="ev-splash ev-splash-bl" src="/img/splash-left.webp" alt="" />
        <div className="every-pin">
          <SecTitle a="Every cup," b="perfectly brewed" cream />
          <div className="every-stage">
            <div className="ev-cup"><img src="/img/cup-tilt.webp" alt="" /></div>
            <article className="feat f1"><h3>Premium coffee beans</h3><p>Only carefully selected beans for consistently exceptional flavor in every cup served.</p></article>
            <article className="feat f2"><h3>Expert baristas</h3><p>Every cup is handcrafted with precision and passion, delivering rich flavor in every sip.</p></article>
            <article className="feat f3"><h3>Fresh every day</h3><p>Freshly brewed coffee prepared whenever you order for the perfect taste experience.</p></article>
            <article className="feat f4"><h3>Cozy cafe experience</h3><p>Relax in a thoughtfully designed space made for work, meetings, and everyday moments.</p></article>
          </div>
        </div>
      </section>

      <section className="crafted">
        <div className="crafted-pin">
          <SecTitle a="Crafted for" b="every moment" />
          <div className="cstage" data-cursor="Look">
            <img className="cimg g1" src="/img/gallery-1.webp" alt="Notebook and latte by a sunny window" />
            <img className="cimg g2" src="/img/gallery-2.webp" alt="Two friends sharing coffee" />
            <img className="cimg g3" src="/img/gallery-3.webp" alt="Bright, curved cafe interior" />
            <img className="cimg g4" src="/img/gallery-4.webp" alt="Lounge seating by tall windows" />
            <img className="cimg g5" src="/img/gallery-5.webp" alt="Guest relaxing with a cup" />
            <img className="cimg g6" src="/img/gallery-6.webp" alt="Coffee bar with mountain view" />
            <img className="cword" src="/img/coffee-word.webp" alt="COFFEE!" />
          </div>
        </div>
      </section>

      <Sec>
        <SecTitle a="Find your" b="perfect brew" />
        <Branches count={2} />
      </Sec>
      <Testimonial />
      <Faq />
      <Sec>
        <SecTitle a="Discover the" b="coffee world" />
        <Posts items={POSTS.slice(0, 3)} />
      </Sec>
    </main>
  );
}

function Band({ w }: { w: string }) {
  return (<><span>{w}</span><Logo /></>);
}
