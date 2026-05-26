import type {Metadata} from 'next';
import { Playfair_Display, Inter } from 'next/font/google';
import './globals.css'; // Global styles

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'The Wedding of Samuel & Agnes | Lake Toba',
  description: 'In the sacred presence of God, we invite you to celebrate the cinematic wedding journey of Samuel Tambunan and Agnes Simanjuntak at Lake Toba.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable} scroll-smooth`}>
      <body suppressHydrationWarning className="bg-neutral-950 text-neutral-100 antialiased font-sans overflow-x-hidden min-h-screen selection:bg-amber-500/30 selection:text-amber-200">
        {children}
      </body>
    </html>
  );
}
