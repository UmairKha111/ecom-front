import { ChevronLeft, ChevronRight, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BRAND_LOGO_URL } from '../../config/site';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

/* Top strip messages. Use only offers and numbers that are true. */
const ANNOUNCEMENTS = [
  'Pan India Shipping from Surat, Gujarat',
  'Party Wear and Everyday Wear Jewellery',
];

/* Add badge: 'B1G1 FREE' to an item only if that offer is running */
const NAV_ITEMS: { label: string; to: string; badge?: string }[] = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Earrings', to: '/shop?category=Earrings' },
  { label: 'Necklaces', to: '/shop?category=Necklaces' },
  { label: 'Rings', to: '/shop?category=Rings' },
  { label: 'Bracelets', to: '/shop?category=Bracelets' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

const iconButton =
  'relative w-10 h-10 flex items-center justify-center text-[#1D1D1D] hover:text-[#B8962E] transition-colors cursor-pointer';
const countBadge =
  'absolute top-0 right-0 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1D1D1D] text-white text-[10px] flex items-center justify-center';

export function Header() {
  const { isAuthenticated } = useAuth();
  const { totalCount, setIsDrawerOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState(0);
  const [height, setHeight] = useState(108);
  const barRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname, search]);

  // The header is fixed, so reserve the same space below it
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    // Subtract anything the layout already places above the header, so no gap is left
    const update = () => {
      const above = spacerRef.current
        ? spacerRef.current.getBoundingClientRect().top + window.scrollY
        : 0;
      setHeight(Math.max(0, bar.offsetHeight - above));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setMessage((i) => (i + 1) % ANNOUNCEMENTS.length),
      4000,
    );
    return () => window.clearTimeout(timer);
  }, [message]);

  const step = (by: number) =>
    setMessage((i) => (i + by + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length);

  const isActive = (to: string) => {
    const [path, params = ''] = to.split('?');
    if (pathname !== path) return false;
    const current = new URLSearchParams(search).get('category');
    return path !== '/shop' || current === new URLSearchParams(params).get('category');
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-40 bg-white border-b border-neutral-300">
        <div ref={barRef}>
          {/* Announcement strip */}
          <div className="bg-[#1D1D1D] text-[#D4B26A]">
            <div className="max-w-5xl mx-auto h-8 xl:h-9 px-1 flex items-center justify-between gap-2">
              <button type="button" aria-label="Previous message" onClick={() => step(-1)} className="p-2 cursor-pointer">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <p className="text-xs sm:text-base font-semibold text-center">{ANNOUNCEMENTS[message]}</p>
              <button type="button" aria-label="Next message" onClick={() => step(1)} className="p-2 cursor-pointer">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Logo, menu, icons */}
          <div className="max-w-[1760px] mx-auto px-2 sm:px-6 xl:px-8 2xl:px-16 h-16 xl:h-[72px] grid grid-cols-[80px_1fr_80px] xl:flex items-center xl:gap-6">
            <button
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
              className={`xl:hidden ${iconButton}`}
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            <Link to="/" className="justify-self-center flex items-center gap-2 shrink-0">
              <img src={BRAND_LOGO_URL} alt="" className="w-10 h-10 xl:w-12 xl:h-12 object-contain" />
              <span className="flex flex-col items-center leading-none text-[#B8962E]">
                <span className="font-serif text-xl xl:text-2xl tracking-[0.08em]">MAHEK</span>
                <span className="text-[9px] xl:text-[10px] tracking-[0.3em] mt-0.5">JEWELLERY</span>
              </span>
            </Link>

            <nav aria-label="Primary" className="hidden xl:flex flex-1 flex-nowrap items-center justify-center gap-x-5 2xl:gap-x-10">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`relative ${item.badge ? 'pt-5' : ''} py-1 text-[15px] 2xl:text-lg font-semibold whitespace-nowrap hover:text-[#B8962E] ${
                    isActive(item.to) ? 'text-[#B8962E]' : 'text-[#1D1D1D]'
                  }`}
                >
                  {item.badge && (
                    <span className="absolute -top-1 left-0 rounded-full bg-neutral-300 px-2 py-0.5 text-[11px] text-white whitespace-nowrap">
                      {item.badge}
                    </span>
                  )}
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="justify-self-end flex items-center 2xl:gap-3">
              <Link
                to={isAuthenticated ? '/account' : '/login'}
                aria-label={isAuthenticated ? 'My account' : 'Sign in'}
                className={`hidden xl:flex ${iconButton}`}
              >
                <User className="w-6 h-6 stroke-[1.5]" />
              </Link>
              <button type="button" aria-label="Search" onClick={() => setSearchOpen((open) => !open)} className={iconButton}>
                <Search className="w-6 h-6 stroke-[1.5]" />
              </button>
              <button
                type="button"
                aria-label={`Shopping bag with ${totalCount} items`}
                onClick={() => setIsDrawerOpen(true)}
                className={iconButton}
              >
                <ShoppingBag className="w-6 h-6 stroke-[1.5]" />
                {totalCount > 0 && <span className={countBadge}>{totalCount}</span>}
              </button>
            </div>
          </div>
        </div>

        {searchOpen && (
          <form onSubmit={submitSearch} className="border-t border-neutral-200 px-4 py-3 flex gap-2 max-w-2xl mx-auto">
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search jewellery..."
              className="min-w-0 flex-1 border border-neutral-300 px-3 py-2 text-sm text-[#1D1D1D] focus:outline-none focus:border-black"
            />
            <button type="submit" className="bg-[#1D1D1D] text-[#D4B26A] px-5 text-sm cursor-pointer">
              Search
            </button>
          </form>
        )}

        {menuOpen && (
          <nav
            aria-label="Mobile"
            style={{ maxHeight: `calc(100dvh - 7rem)` }}
            className="xl:hidden overflow-y-auto border-t border-neutral-200 px-5 pb-4"
          >
            {[
              ...NAV_ITEMS,
              { label: isAuthenticated ? 'My Account' : 'Sign In / Register', to: isAuthenticated ? '/account' : '/login' },
            ].map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="block py-3 border-b border-neutral-100 font-medium text-[#1D1D1D]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>

      <div ref={spacerRef} aria-hidden="true" style={{ height }} />
    </>
  );
}
