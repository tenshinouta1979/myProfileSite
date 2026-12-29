import type { Metadata } from 'next';
import Link from 'next/link';
import '@fontsource-variable/inter';
import { profile } from '@/data/resume';
import { sections } from '@/data/sections';
import { getRevisions } from '@/lib/revisions';
import './globals.css';

export const metadata: Metadata = {
  ...(process.env.SITE_URL ? { metadataBase: new URL(process.env.SITE_URL) } : {}),
  title: { default: `${profile.name} — ${profile.title}`, template: `%s | ${profile.name}` },
  description: profile.bio,
  openGraph: {
    title: `${profile.name} — ${profile.title}`,
    description: profile.bio,
    siteName: 'ryanleetech.com',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [{ version }] = await getRevisions();
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <header className="site-header">
          <div className="site-container header-inner">
            <Link href="/" className="wordmark">ryanleetech.com</Link>
            <nav className="site-nav" aria-label="Main">
              {sections.map(({ href, label, button }) => <Link key={href} href={href} className={button ? 'nav-button' : undefined}>{label}</Link>)}
            </nav>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="site-container footer-inner">
            <span>© {new Date().getFullYear()} {profile.name}</span>
            <Link href="/revisions">{version} · Revisions</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
