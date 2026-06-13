'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin, Send, LayoutGrid } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useFileURL } from '@/lib/files';
import { isValidEmail } from '@/lib/auth';
import { SocialIcons } from './SocialIcons';

export function SiteFooter() {
  const brand = useStore((s) => s.brand);
  const settings = useStore((s) => s.settings);
  const addMessage = useStore((s) => s.addMessage);
  const logoUrl = useFileURL(brand.logoFileId);

  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) return;
    addMessage({ type: 'newsletter', name: '', email: email.trim(), body: 'Newsletter signup' });
    setEmail('');
    setDone(true);
    setTimeout(() => setDone(false), 3000);
  };

  return (
    <footer>
      {/* newsletter band (Image 2) */}
      <div className="bg-gradient-to-r from-brand-600 to-violet-600">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row lg:px-6">
          <SocialIcons />
          <form onSubmit={subscribe} className="flex w-full max-w-md items-center gap-2">
            <span className="hidden whitespace-nowrap font-display text-sm font-bold uppercase tracking-wide text-white sm:block">
              Sign up to newsletter
            </span>
            <div className="flex flex-1 overflow-hidden rounded-lg bg-white">
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full px-3.5 py-2.5 text-sm outline-none"
              />
              <button type="submit" className="flex items-center gap-1.5 bg-amber-400 px-4 text-sm font-bold text-cocoa-900 transition hover:bg-amber-300">
                {done ? 'Done ✓' : <><Send className="h-3.5 w-3.5" /> Subscribe</>}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* main footer (Image 1 dark columns) */}
      <div className="bg-ink text-white/70">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-5 lg:px-6">
          {/* brand col */}
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2.5">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={logoUrl} alt={brand.name} className="h-12 w-auto" />
              ) : (
                <>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-cocoa-900"><LayoutGrid className="h-5 w-5" /></span>
                  <span className="font-display text-xl font-bold text-white">{brand.name}</span>
                </>
              )}
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed">{brand.description}</p>
            <SocialIcons className="mt-5" />
          </div>

          <FooterCol
            title="Company"
            links={[
              { href: '/about', label: 'About Us' },
              { href: '/contact', label: 'Contact Us' },
              { href: '/faq', label: 'FAQs' },
              { href: '/guide', label: 'Buying Guide' },
            ]}
          />
          <FooterCol
            title="Customer Services"
            links={[
              { href: '/orders', label: 'My Orders' },
              { href: '/track', label: 'Track Your Order' },
              { href: '/returns-policy', label: 'Return & Exchange' },
              { href: '/shipping-policy', label: 'Shipping Policy' },
            ]}
          />

          <div>
            <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wide text-white">Contact Info</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" /> {settings.contact.phone}</li>
              <li className="flex items-start gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" /> {settings.contact.email}</li>
              <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" /> {settings.contact.address}</li>
            </ul>
          </div>
        </div>

        {/* bottom bar */}
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-3 px-4 py-4 text-xs sm:flex-row lg:px-6">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>© {new Date().getFullYear()} {brand.name}.</span>
              <Link href="/privacy-policy" className="hover:text-amber-400">Privacy</Link>
              <Link href="/terms" className="hover:text-amber-400">Terms</Link>
            </div>
            <div className="flex items-center gap-2">
              {['VISA', 'MasterCard', 'JazzCash', 'Easypaisa', 'COD'].map((m) => (
                <span key={m} className="rounded bg-white/10 px-2 py-1 font-semibold text-white/80">{m}</span>
              ))}
            </div>
            <span>English &nbsp;|&nbsp; PKR</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h4 className="mb-4 font-display text-sm font-bold uppercase tracking-wide text-white">{title}</h4>
      <ul className="space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="transition hover:text-amber-400">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
