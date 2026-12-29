'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ChevronDown, House } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { sections } from '@/data/sections';

const homeIds = sections.flatMap(({ href }) => (href.startsWith('/#') ? [href.slice(2)] : []));
const mainLinks = sections.filter(({ more }) => !more);
const moreLinks = sections.filter(({ more }) => more);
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

  // The section in the URL wins while the page rests where its link leads,
  // or at the page end if the section is too close to it to reach the top.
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
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const release = () => setClicked(null);
    inputs.forEach((type) => window.addEventListener(type, release, { passive: true }));
    return () => inputs.forEach((type) => window.removeEventListener(type, release));
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!moreRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);

  /** Closes the More menu and keeps keyboard focus on its button, not on a hidden link. */
  function closeMenu() {
    setOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  }

  function navigate(href: string) {
    setClicked(href.startsWith('/#') ? href : null);
  }

  function currentFor(href: string) {
    if (pathname === '/') return href === (clicked ?? `/#${section}`) ? 'location' : undefined;
    if (pathname.replace(/\/$/, '') === href) return 'page';
    // Project and note pages belong to the Projects and Notes sections.
    return href.startsWith('/#') && pathname.startsWith(`/${href.slice(2)}/`) ? 'true' : undefined;
  }

  return (
    <nav className="site-nav" aria-label="Main">
      {mainLinks.map(({ href, label, icon }) => (
        <Link
          key={href}
          href={href}
          className={icon && 'nav-icon'}
          aria-label={icon && label}
          title={icon && label}
          aria-current={currentFor(href)}
          onNavigate={() => navigate(href)}
        >
          {icon ? <House size={20} aria-hidden="true" /> : label}
        </Link>
      ))}
      <div
        ref={moreRef}
        className="nav-more"
        onKeyDown={(event) => { if (open && event.key === 'Escape') closeMenu(); }}
        // Without a relatedTarget the focus went nowhere, as when Safari presses a link: keep the menu for its click.
        onBlur={({ currentTarget, relatedTarget }) => { if (relatedTarget && !currentTarget.contains(relatedTarget)) setOpen(false); }}
      >
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls="nav-more-menu"
          aria-current={moreLinks.some(({ href }) => currentFor(href)) ? 'true' : undefined}
          onClick={() => setOpen(!open)}
        >
          More<ChevronDown size={16} aria-hidden="true" />
        </button>
        <ul id="nav-more-menu" className="nav-menu" hidden={!open}>
          {moreLinks.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} aria-current={currentFor(href)} onClick={closeMenu} onNavigate={() => navigate(href)}>{label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
