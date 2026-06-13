'use client';

import { useEffect } from 'react';
import { AnnouncementBar } from './AnnouncementBar';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { CartDrawer } from './CartDrawer';
import { WhatsAppButton } from './WhatsAppButton';
import { QuickView } from './QuickView';
import { LivePurchasePopup } from './LivePurchasePopup';
import { NewsletterPopup } from './NewsletterPopup';
import { useStore } from '@/store/useStore';

export function AppShell({ children }: { children: React.ReactNode }) {
  const trackVisit = useStore((s) => s.trackVisit);

  // count one visit per browser session (feeds admin dashboard analytics)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!sessionStorage.getItem('zelox-visited')) {
      sessionStorage.setItem('zelox-visited', '1');
      trackVisit();
    }
  }, [trackVisit]);

  return (
    <>
      <div className="flex min-h-screen flex-col bg-[#f6f3ea]">
        <AnnouncementBar />
        <SiteHeader />
        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 lg:px-6">{children}</main>
        <SiteFooter />
      </div>
      <CartDrawer />
      <WhatsAppButton />
      <QuickView />
      <LivePurchasePopup />
      <NewsletterPopup />
    </>
  );
}
