import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';

export function Navbar() {
  const { user, isAdmin } = useAuth();
  const { settings, cartCount, setIsCartOpen, setIsSearchOpen } = useStore();
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const isBestsellersActive =
    location.pathname === '/shop' && searchParams.get('sort') === 'popularity';
  const isBagsActive =
    location.pathname === '/shop' && searchParams.get('sort') !== 'popularity';

  const navLinkClass = (active: boolean) =>
    `text-sm tracking-wide transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b ${
      active
        ? 'text-[#0A0A0A] border-[#C7765E] font-medium'
        : 'text-[#4A4A4A] border-transparent hover:text-[#C7765E] hover:border-[#C7765E]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#0A0A0A]/12">
      {showAnnouncement && (
        <div className="bg-[#0A0A0A] text-white py-2 px-9 relative flex items-center justify-center min-h-[34px]">
          <p className="text-center text-[10.5px] sm:text-xs tracking-[0.16em] uppercase text-white font-medium leading-snug">
            FREE WORLDWIDE SHIPPING ON ALL ORDERS
          </p>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/70 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-[68px] sm:h-[70px] flex items-center justify-between gap-2 md:gap-4 lg:gap-8">
        {/* Zone 1: Original Logo + Brand Wordmark & Tagline */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3 shrink-0 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden p-1.5 -ml-1 text-[#0A0A0A] hover:text-[#C7765E] cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link
            to="/"
            className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3 shrink-0 group"
          >
            <img
              src="/src/assets/images/hadiyara-logo.png"
              alt="Hadiyara brand emblem"
              className="h-7 sm:h-9 lg:h-10 w-auto object-contain mix-blend-multiply shrink-0"
            />
            <span className="flex flex-col leading-none">
              <span className="font-serif text-[17px] sm:text-xl lg:text-[26px] tracking-[0.1em] lg:tracking-[0.14em] uppercase font-medium text-[#0A0A0A] whitespace-nowrap">
                {settings.brandName}
              </span>
              <span className="text-[7.5px] sm:text-[8.5px] lg:text-[9.5px] tracking-[0.13em] lg:tracking-[0.2em] uppercase text-[#A65B45] font-medium mt-0.5 lg:mt-1 whitespace-nowrap">
                {(settings.brandTagline || 'Crafted Bags for Everyday Style').toUpperCase()}
              </span>
            </span>
          </Link>
        </div>

        {/* Zone 2: Single-line Navigation */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Main Navigation">
          <Link to="/" className={navLinkClass(location.pathname === '/')}>
            Home
          </Link>
          <Link to="/shop?sort=popularity" className={navLinkClass(isBestsellersActive)}>
            Bestsellers
          </Link>
          <Link to="/shop" className={navLinkClass(isBagsActive)}>
            Bags
          </Link>
          <Link to="/about" className={navLinkClass(location.pathname === '/about')}>
            About Us
          </Link>
          <Link to="/contact" className={navLinkClass(location.pathname === '/contact')}>
            Contact
          </Link>
        </nav>

        {/* Zone 3: Utility & Bag Actions */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search bags, totes, and handbags"
            className="p-1.5 sm:p-2 text-[#0A0A0A] hover:text-[#C7765E] transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px] stroke-[1.6]" />
          </button>

          <Link
            to={isAdmin ? '/admin' : '/account'}
            aria-label={user ? 'Account' : 'Sign In'}
            className="p-1.5 sm:p-2 text-[#0A0A0A] hover:text-[#C7765E] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <User className="w-[18px] h-[18px] stroke-[1.6]" />
            {isAdmin && (
              <span className="hidden lg:inline text-xs font-medium tracking-wide text-[#A65B45]">
                Admin
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Shopping bag with ${cartCount} items`}
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 bg-[#0A0A0A] text-white hover:bg-[#C7765E] transition-colors text-xs font-medium tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 stroke-[1.6]" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0A0A0A]/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full p-6 flex flex-col justify-between border-r border-[#ECC8AE] z-10">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#ECC8AE]">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/src/assets/images/hadiyara-logo.png"
                    alt="Hadiyara brand emblem"
                    className="h-8 w-auto object-contain mix-blend-multiply"
                  />
                  <div className="flex flex-col leading-none">
                    <span className="font-serif text-lg tracking-[0.12em] uppercase text-[#0A0A0A]">
                      {settings.brandName}
                    </span>
                    <span className="text-[8px] tracking-[0.18em] uppercase text-[#A65B45] mt-1">
                      {(settings.brandTagline || 'Crafted Bags for Everyday Style').toUpperCase()}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-1.5 text-[#4A4A4A] hover:text-[#0A0A0A] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-4">
                {[
                  { to: '/', label: 'Home' },
                  { to: '/shop?sort=popularity', label: 'Bestsellers' },
                  { to: '/shop', label: 'Bags' },
                  { to: '/about', label: 'About Us' },
                  { to: '/contact', label: 'Contact' },
                  { to: '/account', label: 'My Account & Orders' },
                  { to: '/cart', label: 'Shopping Bag' },
                  ...(isAdmin ? [{ to: '/admin', label: 'Hadiyara Admin' }] : []),
                ].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-base text-[#0A0A0A] py-1.5 border-b border-[#ECC8AE]/50 hover:text-[#C7765E]"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
            <p className="text-xs text-[#666666]">{settings.supportEmail}</p>
          </div>
        </div>
      )}
    </header>
  );
}
