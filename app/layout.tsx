import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { ThemeApplier } from '@/lib/hooks';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Alva Electronics — Earbuds & Smartwatches in Pakistan',
  description: 'Premium true-wireless earbuds and smartwatches with COD, online payments and nationwide delivery across Pakistan.',
  manifest: '/manifest.json',
};

export const viewport = { themeColor: '#0e5e4e' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <body className="font-sans">
        <ThemeApplier />
        {children}
      </body>
    </html>
  );
}
