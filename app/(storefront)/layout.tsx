import { AppShell } from '@/components/shop/AppShell';

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
