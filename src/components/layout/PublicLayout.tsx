import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { useToast } from '../../contexts/ToastContext';
import { CartDrawer } from '../CartDrawer';
import { UserAvatar } from '../ui/Primitives';

function dashboardHomeForRole(role?: string): string {
  if (role === 'admin') return '/dashboard/admin';
  if (role === 'seller') return '/dashboard/seller';
  return '/dashboard/buyer';
}

export function PublicLayout() {
  const { user, signOut } = useAuth();
  const { count, setDrawerOpen } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await signOut();
    toast.info('Signed out of PixelMart.');
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
      isActive
        ? 'text-slate-900 underline decoration-blue-600 decoration-2 underline-offset-8'
        : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            PixelMart
          </Link>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
            <NavLink to="/explore" className={navLinkClass}>
              Explore
            </NavLink>
            <NavLink to="/ai-finder" className={navLinkClass}>
              AI Finder
            </NavLink>
            <NavLink to="/become-a-seller" className={navLinkClass}>
              Become a Seller
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Zone 3: Cart & Primary Account Action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open shopping cart"
              className="relative inline-flex items-center justify-center h-9 w-9 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              {count > 0 && (
                <span className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-mono font-semibold flex items-center justify-center tabular-nums">
                  {count}
                </span>
              )}
            </button>

            {user ? (
              <div className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white pl-1.5 pr-3 py-1 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  <UserAvatar name={user.name} image={user.image} size="sm" />
                  <span className="max-w-[110px] truncate">{user.name}</span>
                </button>

                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                    <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-2 shadow-lg z-20">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                        <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        <p className="mt-0.5 text-[11px] font-medium text-blue-600 capitalize">
                          {user.role} account
                        </p>
                      </div>
                      <Link
                        to={dashboardHomeForRole(user.role)}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        Dashboard
                      </Link>
                      <Link
                        to="/profile"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                      >
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        Profile Settings
                      </Link>
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  Get Started
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex items-center justify-center h-9 w-9 rounded-lg border border-slate-200 text-slate-700"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2">
              <Link to="/explore" onClick={() => setMobileOpen(false)} className="py-1.5 text-sm font-medium text-slate-700">
                Explore Products
              </Link>
              <Link to="/ai-finder" onClick={() => setMobileOpen(false)} className="py-1.5 text-sm font-medium text-slate-700">
                AI Product Finder
              </Link>
              <Link to="/become-a-seller" onClick={() => setMobileOpen(false)} className="py-1.5 text-sm font-medium text-slate-700">
                Become a Seller
              </Link>
              <Link to="/about" onClick={() => setMobileOpen(false)} className="py-1.5 text-sm font-medium text-slate-700">
                About
              </Link>
              <Link to="/contact" onClick={() => setMobileOpen(false)} className="py-1.5 text-sm font-medium text-slate-700">
                Contact
              </Link>
            </div>
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    to={dashboardHomeForRole(user.role)}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-slate-900 px-4 py-2.5 text-center text-sm font-medium text-white"
                  >
                    Open {user.role[0].toUpperCase() + user.role.slice(1)} Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-red-600"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-center text-sm font-medium text-slate-700"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-slate-900 px-4 py-2 text-center text-sm font-medium text-white"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
            <div className="md:col-span-1">
              <Link
                to="/"
                className="text-lg font-bold tracking-tight text-slate-900"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                PixelMart
              </Link>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                Curated multi-vendor digital marketplace for design systems, UI kits, templates, icons, and full-stack starters.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 tracking-wide">Marketplace</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                <li><Link to="/explore" className="hover:text-slate-900">Explore Products</Link></li>
                <li><Link to="/explore?category=ui-kits" className="hover:text-slate-900">UI Kits</Link></li>
                <li><Link to="/explore?category=design-systems" className="hover:text-slate-900">Design Systems</Link></li>
                <li><Link to="/explore?category=code-starters" className="hover:text-slate-900">Code Starters</Link></li>
                <li><Link to="/ai-finder" className="hover:text-slate-900">AI Product Finder</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 tracking-wide">Creators & Company</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                <li><Link to="/become-a-seller" className="hover:text-slate-900">Become a Seller</Link></li>
                <li><Link to="/about" className="hover:text-slate-900">About PixelMart</Link></li>
                <li><Link to="/contact" className="hover:text-slate-900">Contact Support</Link></li>
                <li><Link to="/login" className="hover:text-slate-900">Account Sign In</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-900 tracking-wide">Legal & Trust</h3>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                <li><Link to="/privacy" className="hover:text-slate-900">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-slate-900">Terms & Conditions</Link></li>
                <li className="text-xs text-slate-500 pt-1">
                  90% creator payout · Stripe-verified checkout · Private asset delivery
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} PixelMart. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link to="/privacy" className="hover:text-slate-900">Privacy</Link>
              <Link to="/terms" className="hover:text-slate-900">Terms</Link>
              <Link to="/contact" className="hover:text-slate-900">Support</Link>
            </div>
          </div>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
}
