type NavSection = { label: string; href: string; icon?: 'home'; more?: boolean };

// Main menu. Keep the home page sections in page order: the active link depends on it.
// Experience is its own page. `more` moves a link into the More menu; `icon` shows an icon instead of the label.
export const sections: NavSection[] = [
  { label: 'Home', href: '/#overview', icon: 'home' },
  { label: 'Projects', href: '/#projects' },
  { label: 'Identity', href: '/#identity', more: true },
  { label: 'Experience', href: '/experience' },
  { label: 'Notes', href: '/#notes', more: true },
  { label: 'Contact', href: '/#contact' },
];
