import type { Metadata } from 'next';
import { Faq, InnerHero, Sec, SecTitle } from '@/components/Sections';
import { ReservationForm } from '@/components/ReservationForm';

export const metadata: Metadata = { title: 'Reservation' };

export default function Reservation() {
  return (
    <main className="page" data-page="reservation">
      <InnerHero a="Reserve your" b="perfect table" img="hero-resa" alt="Takeaway cup on a wooden tray of coffee beans" />
      <Sec>
        <SecTitle a="Book your" b="coffee experience" />
        <ReservationForm />
      </Sec>
      <Faq />
    </main>
  );
}
