import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ArrowRight, Bell, Flame, Menu, Search, User, X } from 'lucide-react';
import { BRAND, ROLE_META } from '../config/brand';
import { useAppStore } from '../store/useAppStore';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/track-order', label: 'Track Order' },
  { to: '/support', label: 'Support' },
];

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, currentUser } = useAppStore();
  const navigate = useNavigate();

  const portalPath = currentUser ? ROLE_META[currentUser.role]?.homePath : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF8F7] text-[#111827]">
      {/* Concept 1 FlameGo Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-rose-100/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-[70px] flex items-center justify-between gap-4">
          {/* FlameGo Brand Mark */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#EF4444] to-[#B91C1C] flex items-center justify-center text-white shadow-sm">
              <Flame className="w-5 h-5 fill-current" />
            </div>
            <span className="font-heading font-extrabold text-xl tracking-tight">
              <span className="text-[#111827]">Flame</span>
              <span className="text-[#DC2626]">Go</span>
            </span>
          </Link>

          {/* Center Nav */}
          <nav className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#DC2626] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-0.5 after:bg-[#DC2626] after:rounded-full'
                      : 'text-slate-600 hover:text-[#DC2626]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="hidden lg:flex items-center gap-2.5">
            <Link
              to="/track-order"
              aria-label="Search Order"
              className="w-9 h-9 rounded-full text-slate-500 hover:text-[#DC2626] hover:bg-rose-50 flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4" />
            </Link>
            <Link
              to="/customer/dashboard"
              aria-label="Customer Dashboard"
              className="w-9 h-9 rounded-full text-slate-500 hover:text-[#DC2626] hover:bg-rose-50 flex items-center justify-center transition-colors"
            >
              <Bell className="w-4 h-4" />
            </Link>

            {isAuthenticated && currentUser ? (
              <button
                type="button"
                onClick={() => navigate(portalPath)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                {ROLE_META[currentUser.role]?.shortLabel} Portal
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
              >
                Login / Sign Up
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-rose-50"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-rose-100 bg-white px-4 py-4 space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-rose-50 text-[#DC2626] font-semibold' : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-3 border-t border-slate-100 flex flex-col gap-2">
              <Link
                to="/book-refill"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-full bg-[#DC2626] text-white text-sm font-semibold"
              >
                Book a Refill →
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-full border border-slate-200 text-[#111827] text-sm font-semibold"
              >
                Login / Sign Up
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Clean Minimal Footer */}
      <footer className="bg-[#111318] text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-full bg-[#DC2626] flex items-center justify-center text-white">
                <Flame className="w-4 h-4 fill-current" />
              </div>
              <span className="font-heading font-extrabold text-white text-base">
                Flame<span className="text-[#EF4444]">Go</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Refill. Relax. Repeat. Modern LPG cylinder booking, live delivery tracking, and multi-role distribution ERP.
            </p>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-white text-xs uppercase tracking-wider mb-3">
              Customer Flow
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/book-refill" className="hover:text-white">Book a Refill</Link></li>
              <li><Link to="/track-order" className="hover:text-white">Track Order (#FG123456)</Link></li>
              <li><Link to="/customer/dashboard" className="hover:text-white">Customer Dashboard</Link></li>
              <li><Link to="/support" className="hover:text-white">24×7 Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-white text-xs uppercase tracking-wider mb-3">
              Distribution ERP
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/services" className="hover:text-white">Our Services &amp; Network</Link></li>
              <li><Link to="/lpg-pricing" className="hover:text-white">State-wise Daily Pricing</Link></li>
              <li><Link to="/register" className="hover:text-white">Become a Distributor</Link></li>
              <li><Link to="/registration-status" className="hover:text-white">Track Registration</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-white text-xs uppercase tracking-wider mb-3">
              Corporate &amp; ERP Access
            </h4>
            <p className="text-xs text-slate-400">Helpline: {BRAND.supportPhone}</p>
            <p className="text-xs text-slate-400 mt-1">Email: {BRAND.supportEmail}</p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-[#EF4444] hover:underline"
            >
              Open 6-Role Portal Switcher <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-[11px] text-slate-500 px-4">
          © {new Date().getFullYear()} {BRAND.name}. Illustrative demonstration pricing &amp; logistics data only.
        </div>
      </footer>
    </div>
  );
}
