import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User as UserIcon,
  Menu,
  X,
  Globe,
  LogOut,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import { MorpankhIcon } from './SacredMotifs';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { lang, toggleLang, t } = useLanguage();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setProfileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileOpen(false);
    } else {
      navigate('/shop');
    }
  };

  const dashboardPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'seller' ? '/seller' : '/dashboard';

  const navItems = [
    { label: t('home'), to: '/home' },
    { label: t('shop'), to: '/shop' },
    { label: t('poshak'), to: '/category/royal-poshak' },
    { label: t('jewellery'), to: '/category/jewellery-ornaments' },
    { label: t('shringar'), to: '/category/complete-shringar-sets' },
    { label: t('festivals'), to: '/festivals' },
    { label: t('becomeSeller'), to: '/become-seller' },
  ];

  const wishlistCount = user?.wishlist?.length || 0;

  return (
    <header className="sticky top-0 z-40 bg-[#FCF8F1]/95 backdrop-blur-md border-b border-[#C49A50]/40 shadow-sm">
      {/* Subtle Top Devotional Strip */}
      <div className="bg-[#702B38] text-[#F7F0E4] text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <p className="truncate font-devanagari">
            जय श्री कृष्ण •{' '}
            {lang === 'hi'
              ? 'हर श्रृंगार में भक्ति, हर रूप में प्रेम।'
              : 'Devotion in Every Detail — Handcrafted in Vrindavan'}
          </p>
          <div className="hidden sm:flex items-center gap-4 shrink-0 text-[#DFC07D]">
            <span>Free Delivery above ₹1,499</span>
            <span>•</span>
            <span>Size 0 to 12 Custom Fit</span>
          </div>
        </div>
      </div>

      <div className="sacred-border-top h-1.5 w-full opacity-80" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-3">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <MorpankhIcon className="w-8 h-8 transition-transform duration-300 group-hover:scale-105" />
            <div className="leading-none">
              <span className="font-display text-base sm:text-2xl font-bold tracking-wider text-[#702B38]">
                SHRINGARIKA
              </span>
              <span className="hidden text-[10px] font-devanagari font-semibold tracking-widest text-[#C49A50] sm:block sm:text-[11px]">
                श्रृंगारिका • वृंदावन
              </span>
            </div>
          </Link>

          {/* Search Bar (Tablet & Desktop) */}
          <form onSubmit={handleSearch} className="hidden lg:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('searchPlaceholder')}
                className="w-full pl-4 pr-10 py-2 rounded-full bg-[#F7F0E4] border border-[#C49A50]/50 text-sm text-[#493326] placeholder-[#735847]/70 focus:outline-none focus:border-[#702B38] focus:ring-1 focus:ring-[#702B38]"
              />
              <button
                type="submit"
                aria-label="Search products"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#702B38] hover:bg-[#C49A50]/20 transition"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Right Action Controls */}
          <div className="flex items-center gap-0.5 sm:gap-2.5">
            {/* Language Switcher */}
            <button
              onClick={toggleLang}
              className="hidden items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[#C49A50]/55 bg-[#F7F0E4] text-xs font-semibold text-[#702B38] hover:bg-[#EDE2CF] transition lg:flex"
              title="Switch Hindi / English"
            >
              <Globe className="w-3.5 h-3.5 text-[#176B68]" />
              <span>{lang === 'en' ? 'EN / हिं' : 'हिं / EN'}</span>
            </button>

            {/* Wishlist */}
            <Link
              to={user ? '/dashboard?tab=wishlist' : '/auth'}
              className="relative p-1.5 rounded-full text-[#493326] hover:bg-[#EDE2CF] transition sm:p-2"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#176B68] text-[#F7F0E4] text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative p-1.5 rounded-full text-[#493326] hover:bg-[#EDE2CF] transition sm:p-2"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#702B38] text-[#F7F0E4] text-[10px] font-bold flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* Auth / Profile */}
            {user ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  className="flex items-center gap-2 pl-2.5 pr-3 py-1.5 rounded-full bg-[#702B38] text-[#F7F0E4] text-xs sm:text-sm font-medium hover:bg-[#521D27] transition"
                >
                  <UserIcon className="w-4 h-4 text-[#DFC07D]" />
                  <span className="hidden sm:inline max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                </button>
                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-[#FCF8F1] border border-[#C49A50]/50 shadow-sacred py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-[#C49A50]/20">
                      <p className="text-sm font-semibold text-[#702B38] truncate">{user.name}</p>
                      <p className="text-xs text-[#735847] capitalize">{user.role} Account</p>
                    </div>
                    <Link
                      to={dashboardPath}
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#493326] hover:bg-[#F7F0E4]"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[#176B68]" />
                      {user.role === 'admin'
                        ? 'Admin Control Panel'
                        : user.role === 'seller'
                        ? 'Seller Studio'
                        : 'My Seva & Orders'}
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setProfileMenuOpen(false);
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#702B38] hover:bg-[#F7F0E4] border-t border-[#C49A50]/20 mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="hidden px-4 py-1.5 rounded-full bg-[#702B38] text-[#F7F0E4] text-xs sm:text-sm font-semibold hover:bg-[#521D27] transition shadow-sm lg:inline-flex"
              >
                Login
              </Link>
            )}

            {/* Mobile Toggle */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-1.5 rounded-lg text-[#702B38] hover:bg-[#EDE2CF] sm:p-2"
              aria-label="Toggle Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Desktop Nav Links Row */}
        <nav className="hidden lg:flex items-center justify-center gap-6 py-2.5 border-t border-[#C49A50]/25 text-sm font-medium">
          {navItems.map((item) => {
            const isActive =
              item.to === '/home' ? pathname === '/home' : pathname.startsWith(item.to.split('?')[0]);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative whitespace-nowrap py-0.5 transition-colors ${
                  isActive
                    ? 'font-semibold text-[#702B38] after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:rounded-full after:bg-[#C49A50]'
                    : 'text-[#493326] hover:text-[#702B38]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#C49A50]/35 bg-[#FCF8F1] px-4 py-4 space-y-3 shadow-lg">
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={toggleLang}
              className="flex items-center gap-1.5 rounded-full border border-[#C49A50]/55 bg-[#F7F0E4] px-3 py-2 text-xs font-semibold text-[#702B38]"
              title="Switch Hindi / English"
            >
              <Globe className="h-3.5 w-3.5 text-[#176B68]" />
              {lang === 'en' ? 'EN / हिं' : 'हिं / EN'}
            </button>
            {!user && (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="rounded-full bg-[#702B38] px-4 py-2 text-xs font-semibold text-[#F7F0E4]"
              >
                Login
              </Link>
            )}
          </div>
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full pl-4 pr-10 py-2.5 rounded-full bg-[#F7F0E4] border border-[#C49A50]/45 text-sm"
            />
            <button type="submit" aria-label="Search" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#702B38]">
              <Search className="w-4 h-4" />
            </button>
          </form>
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => {
              const isActive = item.to === '/home' ? pathname === '/home' : pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'border-[#702B38] bg-[#702B38] text-[#F7F0E4]'
                      : 'border-[#C49A50]/25 bg-[#F7F0E4] text-[#493326] hover:bg-[#EDE2CF]'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
