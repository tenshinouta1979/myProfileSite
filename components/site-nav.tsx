'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { sections } from '@/data/sections';

const homeIds = sections.flatMap(({ href }) => (href.startsWith('/#') ? [href.slice(2)] : []));
const inputs = ['wheel', 'touchmove', 'pointerdown', 'keydown', 'popstate'];

function subscribe(onChange: () => void) {
  window.addEventListener('scroll', onChange, { passive: true });
  window.addEventListener('resize', onChange);
  return () => {
    window.removeEventListener('scroll', onChange);
    window.removeEventListener('resize', onChange);
  };
}

/** The home page section being read, judged by the scroll position. */
function readSection() {
  const root = document.documentElement;
  const found = homeIds.flatMap((id) => document.getElementById(id) ?? []);
  const end = root.scrollHeight - window.innerHeight;

  // The section in the URL wins while the page rests where its link leads. The last
  // sections cannot reach the top of the window, so their link stops at the page end.
  const linked = found.find(({ id }) => `#${id}` === window.location.hash);
  if (linked) {
    const offset = parseFloat(getComputedStyle(root).scrollPaddingTop) + parseFloat(getComputedStyle(linked).scrollMarginTop);
    const destination = linked.getBoundingClientRect().top + window.scrollY - (offset || 0);
    if (Math.abs(window.scrollY - Math.min(destination, end)) <= 2) return linked.id;
  }

  // Otherwise it is the last section that starts above a line in the upper part of the window.
  // Just before the page end the line slides to the bottom, so the last section gets its turn.
  const line = Math.max(Math.min(window.innerHeight * 0.35, 320), window.innerHeight - (end - window.scrollY) * 4);
  return found.findLast((section) => section.getBoundingClientRect().top <= line)?.id ?? homeIds[0];
}

export function SiteNav() {
  const pathname = usePathname();
  const section = useSyncExternalStore(subscribe, readSection, () => homeIds[0]);
  // A clicked section stays active while the page scrolls to it, until the visitor does something else.
  const [clicked, setClicked] = useState<string | null>(null);

  useEffect(() => {
    const release = () => setClicked(null);
    inputs.forEach((type) => window.addEventListener(type, release, { passive: true }));
    return () => inputs.forEach((type) => window.removeEventListener(type, release));
  }, []);

  function currentFor(href: string) {
    if (pathname === '/') return href === (clicked ?? `/#${section}`) ? 'location' : undefined;
    if (pathname.replace(/\/$/, '') === href) return 'page';
    // Project and note pages belong to the Projects and Notes sections.
    return href.startsWith('/#') && pathname.startsWith(`/${href.slice(2)}/`) ? 'true' : undefined;
  }

  return (
    <nav className="site-nav" aria-label="Main">
      {sections.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={currentFor(href)} onNavigate={() => setClicked(href.startsWith('/#') ? href : null)}>{label}</Link>
      ))}
    </nav>
  );
}
