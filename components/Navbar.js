'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// One row, left to right. The four tools (Chart, Growth, vs Treasuries, Dividends) live in each ticker page's own tab strip,
// not up here. Hub goes to the Strategy hub; the issuer row under the header switches issuer.
const links = [
  { label: 'Home', href: '/' },
  { label: 'Hub', href: '/strc', hub: true },
  { label: 'Money Flow', href: '/money-flow' },
  { label: 'News', href: '/news' },
  { label: 'Thoughts', href: '/thought-of-the-day' },
  { label: 'Blog', href: '/blog' },
  { label: 'About Me', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Subscribe', href: '/subscribe' },
];

// Ticker hub pages — the "Hub" link is highlighted on any of them
const HUB_PATHS = ['/strc', '/strk', '/strf', '/strd', '/stre', '/sata', '/sats', '/bmnp', '/chad', '/more'];

const allLinks = links;

const XIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77z" />
  </svg>
);

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href, hub) =>
    hub
      ? HUB_PATHS.includes(pathname)
      : pathname === href || (href !== '/' && pathname.startsWith(href + '/'));

  const renderLink = link => (
    <Link
      key={link.href}
      href={link.href}
      prefetch={false}
      className="text-sm font-medium transition-colors"
      style={{ color: isActive(link.href, link.hub) ? 'var(--accent-gold)' : 'var(--text-muted)' }}
    >
      {link.label}
    </Link>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-40"
      style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-12">
          {/* Logo */}
          <Link href="/" prefetch={false} className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <span style={{ display: 'inline-block', width: 12, height: 12, background: 'var(--accent-gold)', borderRadius: 2, flexShrink: 0 }} />
            <span style={{ color: 'var(--text-primary)' }}>Digital Credit Yield</span>
          </Link>

          {/* Desktop links — one row */}
          <div className="hidden lg:flex items-center gap-6">
            {links.map(renderLink)}
            <a
              href="https://x.com/DCYieldHub"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow @DCYieldHub on X"
              className="transition-colors hover:text-white"
              style={{ color: 'var(--text-muted)' }}
            >
              <XIcon />
            </a>
          </div>

          {/* Hamburger */}
          <button
            onClick={() => setOpen(!open)}
            className="lg:hidden flex items-center justify-center min-h-[44px] min-w-[44px] rounded-lg"
            style={{ color: 'var(--text-muted)' }}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {open
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="lg:hidden" style={{ borderTop: '1px solid var(--border)', background: 'var(--bg-card)' }}>
          <div className="px-4 py-3 flex flex-col gap-1">
            {allLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                onClick={() => setOpen(false)}
                className="py-3 px-2 text-sm font-medium rounded-lg min-h-[44px] flex items-center"
                style={{
                  color: pathname === link.href ? 'var(--accent-gold)' : 'var(--text-primary)',
                  background: pathname === link.href ? 'var(--bg-card-hover)' : 'transparent',
                }}
              >
                {link.label}
              </Link>
            ))}
            <a
              href="https://x.com/DCYieldHub"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="py-3 px-2 text-sm font-medium rounded-lg min-h-[44px] flex items-center gap-2"
              style={{ color: 'var(--text-muted)' }}
            >
              <XIcon size={14} />
              Follow on X
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
