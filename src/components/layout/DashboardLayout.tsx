import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeDollarSign,
  CreditCard,
  FileCheck2,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PlusCircle,
  Receipt,
  ShoppingBag,
  Tag,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { UserAvatar } from '../ui/Primitives';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

const BUYER_NAV: NavItem[] = [
  { to: '/dashboard/buyer', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
  { to: '/dashboard/buyer/purchases', label: 'Purchases & Downloads', icon: <ShoppingBag className="h-4 w-4" /> },
  { to: '/dashboard/buyer/reviews', label: 'My Reviews', icon: <MessageSquare className="h-4 w-4" /> },
  { to: '/dashboard/buyer/wishlist', label: 'Wishlist', icon: <Heart className="h-4 w-4" /> },
  { to: '/dashboard/buyer/profile', label: 'Profile Settings', icon: <User className="h-4 w-4" /> },
];

const SELLER_NAV: NavItem[] = [
  { to: '/dashboard/seller', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
  { to: '/dashboard/seller/products', label: 'My Products', icon: <Package className="h-4 w-4" />, end: true },
  { to: '/dashboard/seller/products/add', label: 'Add Product', icon: <PlusCircle className="h-4 w-4" /> },
  { to: '/dashboard/seller/sales', label: 'Sales Ledger', icon: <TrendingUp className="h-4 w-4" /> },
  { to: '/dashboard/seller/earnings', label: 'Earnings (90%)', icon: <BadgeDollarSign className="h-4 w-4" /> },
  { to: '/dashboard/seller/reviews', label: 'Product Reviews', icon: <MessageSquare className="h-4 w-4" /> },
  { to: '/dashboard/seller/profile', label: 'Store Profile', icon: <User className="h-4 w-4" /> },
];

const ADMIN_NAV: NavItem[] = [
  { to: '/dashboard/admin', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
  { to: '/dashboard/admin/users', label: 'Users', icon: <Users className="h-4 w-4" /> },
  { to: '/dashboard/admin/sellers', label: 'Seller Applications', icon: <FileCheck2 className="h-4 w-4" /> },
  { to: '/dashboard/admin/products', label: 'Products', icon: <Package className="h-4 w-4" /> },
  { to: '/dashboard/admin/orders', label: 'Orders', icon: <Receipt className="h-4 w-4" /> },
  { to: '/dashboard/admin/payments', label: 'Payments', icon: <CreditCard className="h-4 w-4" /> },
  { to: '/dashboard/admin/reviews', label: 'Reviews', icon: <MessageSquare className="h-4 w-4" /> },
  { to: '/dashboard/admin/coupons', label: 'Coupons', icon: <Tag className="h-4 w-4" /> },
];

export function DashboardLayout({ section }: { section: 'buyer' | 'seller' | 'admin' }) {
  const { user, signOut } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = section === 'admin' ? ADMIN_NAV : section === 'seller' ? SELLER_NAV : BUYER_NAV;
  const activeItem =
    navItems.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    ) || navItems[0];

  const sectionLabel =
    section === 'admin' ? 'Admin Console' : section === 'seller' ? 'Seller Studio' : 'Buyer Workspace';

  const handleLogout = async () => {
    await signOut();
    toast.info('Signed out successfully.');
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200">
        <Link
          to="/"
          className="text-lg font-bold tracking-tight text-slate-900"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          PixelMart
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-slate-500 hover:text-slate-900"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-4 pt-5 pb-2">
        <p className="px-2 text-xs font-semibold text-slate-400">{sectionLabel}</p>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            {item.icon}
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}

        {section !== 'buyer' && (
          <div className="pt-4 mt-4 border-t border-slate-100">
            <Link
              to="/dashboard/buyer"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Switch to Buyer Purchases
            </Link>
          </div>
        )}
      </nav>

      <div className="border-t border-slate-200 p-4 space-y-2">
        <Link
          to="/explore"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-64 max-w-[85vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-slate-400 truncate">
                {sectionLabel} / <span className="text-slate-600">{activeItem.label}</span>
              </p>
              <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                {activeItem.label}
              </h1>
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-semibold text-slate-900 leading-tight">{user.name}</p>
                <p className="text-[11px] text-slate-500 capitalize">{user.role}</p>
              </div>
              <UserAvatar name={user.name} image={user.image} size="sm" />
            </div>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
