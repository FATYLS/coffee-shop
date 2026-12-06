import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Experience } from '@/components/Experience';
import { Sprites } from '@/components/Sprites';
import './globals.css';

const bric = localFont({
  src: './fonts/bricolage.woff2',
  variable: '--font-bric',
  weight: '200 800',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '75% 100%' }],
});
const bebas = localFont({ src: './fonts/bebas.woff2', variable: '--font-bebas', display: 'swap' });
const cabin = localFont({
  src: [
    { path: './fonts/cabin-condensed-latin-400-normal.woff2', weight: '400' },
    { path: './fonts/cabin-condensed-latin-500-normal.woff2', weight: '500' },
    { path: './fonts/cabin-condensed-latin-600-normal.woff2', weight: '600' },
  ],
  variable: '--font-cabin',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'Coffee — Fuel your moment', template: '%s · Coffee' },
  description: 'Handcrafted coffee, cozy branches and the stories behind every brew.',
};

export const viewport: Viewport = { themeColor: '#49291c' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bric.variable} ${bebas.variable} ${cabin.variable}`}>
      <body>
        <Sprites />
        <Experience>{children}</Experience>
      </body>
    </html>
  );
}
