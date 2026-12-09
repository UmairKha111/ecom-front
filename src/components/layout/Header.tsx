import { Bookmark, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BRAND_LOGO_URL } from '../../config/site';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Earrings', to: '/shop?category=Earrings' },
  { label: 'Necklaces', to: '/shop?category=Necklaces' },
  { label: 'Rings', to: '/shop?category=Rings' },
  { label: 'Bracelets', to: '/shop?category=Bracelets' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Header() {
  const { isAuthenticated, user } = useAuth();
  const { totalCount, setIsDrawerOpen } = useCart();
  const { savedIds } = useWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  const isNavItemActive = (to: string) => {
    if (to === '/') return location.pathname === '/';
    if (to.startsWith('/shop?category=')) {
      const targetCat = decodeURIComponent(to.split('category=')[1] || '');
      const params = new URLSearchParams(location.search);
      return location.pathname === '/shop' && params.get('category') === targetCat;
    }
    if (to === '/shop') {
      const params = new URLSearchParams(location.search);
      return location.pathname === '/shop' && !params.get('category');
    }
    return location.pathname === to;
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    if (trimmed) {
      navigate(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/shop');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#1A3763] text-white border-b border-white/15">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-[72px] sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Mobile Menu + Brand Wordmark */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-10 h-10 -ml-1.5 flex items-center justify-center text-white hover:text-[#D6E0EE] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link
            to="/"
            className="flex items-center gap-2 sm:gap-3 whitespace-nowrap shrink-0 group"
          >
            <img
              src={BRAND_LOGO_URL}
              alt="Mahek Jewellery Logo"
              className="w-13 h-13 sm:w-16 sm:h-16 object-contain shrink-0"
            />
            <span className="flex flex-col items-start leading-none">
              <span className="font-serif text-xl sm:text-[26px] tracking-[0.12em] sm:tracking-[0.14em] text-white font-medium">
                MAHEK
              </span>
              <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.28em] sm:tracking-[0.34em] text-[#B8C7DC] mt-0.5">
                JEWELLERY
              </span>
            </span>
          </Link>
        </div>

        {/* Center: Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-[13px] text-[#D6E0EE]"
        >
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 ${
                  active
                    ? 'text-white border-white font-medium'
                    : 'border-transparent hover:text-white hover:border-[#B8C7DC]/60'
                }`}
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Right: Utility Actions */}
        <div className="flex items-center gap-0.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search jewellery"
            className="w-10 h-10 flex items-center justify-center text-white hover:text-[#D6E0EE] transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px] stroke-[1.5]" />
          </button>

          <Link
            to="/wishlist"
            aria-label={`Saved pieces (${savedIds.length}, saved locally)`}
            title="Saved pieces (local shortlist)"
            className="relative w-10 h-10 items-center justify-center text-white hover:text-[#D6E0EE] transition-colors hidden sm:inline-flex"
          >
            <Bookmark className="w-[18px] h-[18px] stroke-[1.5]" />
            {savedIds.length > 0 && (
              <span className="absolute top-1.5 right-1.5 text-[10px] font-medium tabular-nums text-[#1A3763] bg-white w-4 h-4 rounded-full flex items-center justify-center">
                {savedIds.length}
              </span>
            )}
          </Link>

          <Link
            to={isAuthenticated ? '/account' : '/login'}
            aria-label={isAuthenticated ? `Account (${user?.name || 'Profile'})` : 'Sign in'}
            className="min-w-[40px] h-10 px-1.5 flex items-center justify-center text-white hover:text-[#D6E0EE] transition-colors gap-1.5"
          >
            <User className="w-[18px] h-[18px] stroke-[1.5]" />
            {isAuthenticated && user?.name && (
              <span className="hidden xl:inline text-xs text-white max-w-[90px] truncate">
                {user.name.split(' ')[0]}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label={`Shopping bag with ${totalCount} items`}
            className="min-w-[40px] h-10 pl-1.5 pr-1 -mr-1 text-white hover:text-[#D6E0EE] transition-colors inline-flex items-center justify-center gap-1 cursor-pointer"
          >
            <ShoppingBag className="w-[18px] h-[18px] stroke-[1.5]" />
            <span className="text-[11px] font-medium tabular-nums bg-white text-[#1A3763] min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center">
              {totalCount}
            </span>
          </button>
        </div>
      </div>

      {/* Inline Search Drawer */}
      {searchOpen && (
        <div className="border-t border-white/15 bg-[#132B4F] px-3 sm:px-6 lg:px-8 py-3.5">
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto flex items-center gap-2 sm:gap-3">
            <Search className="w-4 h-4 text-[#B8C7DC] shrink-0 hidden sm:block" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chokers, jhumkas, rings..."
              autoFocus
              className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-[#B8C7DC]/80 focus:outline-none py-2 border-b border-[#B8C7DC]/60"
            />
            <button
              type="submit"
              className="px-3.5 sm:px-4 py-2 bg-white text-[#1A3763] text-xs uppercase tracking-wider font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="w-9 h-9 flex items-center justify-center text-[#B8C7DC] hover:text-white shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/15 bg-[#1A3763] max-h-[calc(100dvh-4.5rem)] overflow-y-auto px-5 py-5">
          <nav aria-label="Mobile Navigation" className="flex flex-col">
            {NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item.to);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`text-base py-3 border-b border-white/10 min-h-[44px] flex items-center justify-between ${
                    active ? 'text-white font-medium' : 'text-[#D6E0EE]'
                  }`}
                >
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            <NavLink
              to="/wishlist"
              className="text-base py-3 border-b border-white/10 text-[#D6E0EE] min-h-[44px] flex items-center justify-between"
            >
              <span>Saved Pieces (Local)</span>
              <span className="text-xs tabular-nums text-[#B8C7DC]">{savedIds.length}</span>
            </NavLink>
            <NavLink
              to={isAuthenticated ? '/account' : '/login'}
              className="text-base py-3.5 text-white font-medium min-h-[44px] flex items-center justify-between"
            >
              <span>{isAuthenticated ? 'My Account' : 'Sign In / Register'}</span>
            </NavLink>
          </nav>
        </div>
      )}
    </header>
  );
}
