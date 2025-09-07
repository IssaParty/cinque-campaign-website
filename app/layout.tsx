import './globals.css';
import Link from 'next/link';

export const metadata = { title: 'Campaign', description: 'Official campaign website' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen text-slate-900">
        <header className="p-4 border-b flex gap-6">
          <Link href="/">Home</Link>
          <Link href="/donate">Donate</Link>
          <Link href="/store">Store</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </header>
        <main className="p-6 max-w-5xl mx-auto">{children}</main>
        <footer className="p-6 mt-10 border-t text-sm">
          <p>Paid for by {process.env.NEXT_PUBLIC_CAMPAIGN_NAME}</p>
          <p className="mt-2">© {new Date().getFullYear()} {process.env.NEXT_PUBLIC_CAMPAIGN_NAME}. All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}
