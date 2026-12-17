import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';

export function Navbar() {
  const { user, isAdmin } = useAuth();
  const { settings, cartCount, setIsCartOpen, setIsSearchOpen } = useStore();
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm tracking-wide transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b ${
      isActive
        ? 'text-[#0A0A0A] border-[#C7765E] font-medium'
        : 'text-[#4A4A4A] border-transparent hover:text-[#C7765E] hover:border-[#C7765E]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#0A0A0A]/12">
      {showAnnouncement && (
        <div className="bg-[#0A0A0A] text-white text-xs py-2 px-4 relative flex items-center justify-center min-h-[34px]">
          <p className="text-center tracking-wide pr-6 truncate max-w-4xl">
            <span className="text-[#ECC8AE] mr-1.5 font-medium">
              {settings.brandTagline || 'Spread love with gifts'}
            </span>
            <span aria-hidden="true" className="text-[#C7765E] mx-1.5">·</span>
            <span>{settings.announcementText}</span>
          </p>
          <button
            type="button"
            onClick={() => setShowAnnouncement(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#ECC8AE] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="md:hidden p-2 -ml-2 text-[#0A0A0A] hover:text-[#C7765E] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link
            to="/"
            className="font-serif text-2xl sm:text-[28px] tracking-[0.12em] uppercase font-medium text-[#0A0A0A] whitespace-nowrap shrink-0"
          >
            {settings.brandName}
          </Link>
        </div>

        {/* Zone 2: Single-line Navigation */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main Navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Shop Gifts
          </NavLink>
          <NavLink to="/shop?category=gift-boxes" className={navLinkClass}>
            Gift Boxes
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Zone 3: Utility & Bag Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search gifts and handbags"
            className="p-2 text-[#0A0A0A] hover:text-[#C7765E] transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px] stroke-[1.6]" />
          </button>

          <Link
            to={isAdmin ? '/admin' : '/account'}
            aria-label={user ? 'Account' : 'Sign In'}
            className="p-2 text-[#0A0A0A] hover:text-[#C7765E] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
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
            className="flex items-center gap-2 px-3.5 py-2 bg-[#0A0A0A] text-white hover:bg-[#C7765E] transition-colors text-xs font-medium tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 stroke-[1.6]" />
            <span className="tabular-nums">Bag ({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-[#0A0A0A]/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full p-6 flex flex-col justify-between border-r border-[#ECC8AE] z-10">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#ECC8AE]">
                <span className="font-serif text-xl tracking-[0.1em] uppercase text-[#0A0A0A]">
                  {settings.brandName}
                </span>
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
                  { to: '/shop', label: 'Shop All Gifts' },
                  { to: '/shop?category=gift-boxes', label: 'Curated Gift Boxes' },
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
