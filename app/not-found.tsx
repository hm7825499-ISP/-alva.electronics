import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4f5f9] px-6 text-center">
      <div className="font-display text-7xl font-bold text-brand-600">404</div>
      <h1 className="mt-3 font-display text-2xl font-bold text-cocoa-900">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-black/55">
        The page you&apos;re looking for doesn&apos;t exist or may have moved.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-xl bg-cocoa-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-cocoa-900">Go Home</Link>
        <Link href="/shop" className="rounded-xl border border-black/10 bg-white px-6 py-3 text-sm font-semibold transition hover:border-brand-400">Browse Shop</Link>
      </div>
    </div>
  );
}
