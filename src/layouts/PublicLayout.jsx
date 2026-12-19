import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ArrowRight, Flame, Menu, User, X } from 'lucide-react';
import { BRAND, ROLE_META } from '../config/brand';
import { useAppStore } from '../store/useAppStore';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/book-refill', label: 'Book a Refill' },
  { to: '/track-order', label: 'Track Order' },
  { to: '/services', label: 'Our Services' },
  { to: '/support', label: 'Support' },
];

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, currentUser } = useAppStore();
  const navigate = useNavigate();

  const portalPath = currentUser ? ROLE_META[currentUser.role]?.homePath : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB] text-[#172033]">
      {/* Sleek Obsidian-Glass Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#080F1D]/92 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FB923C] to-[#EA580C] flex items-center justify-center text-white shadow-lg shadow-orange-500/25 group-hover:scale-105 transition-transform">
              <Flame className="w-5 h-5 fill-current" />
            </div>
            <span className="font-heading font-extrabold text-xl tracking-tight text-white">
              Flame<span className="text-[#FB923C]">Go</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 bg-white/5 border border-white/10 rounded-full p-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#F97316] text-white font-semibold shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <Link
              to="/customer/dashboard"
              aria-label="Customer Dashboard"
              title="Open Customer Dashboard"
              className="w-9 h-9 rounded-full border border-white/15 bg-white/5 flex items-center justify-center text-slate-200 hover:border-[#FB923C] hover:text-[#FB923C] transition-colors"
            >
              <User className="w-4 h-4" />
            </Link>

            {isAuthenticated && currentUser ? (
              <button
                type="button"
                onClick={() => navigate(portalPath)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs sm:text-sm font-semibold shadow-lg shadow-orange-500/20 transition-all"
              >
                <span>{ROLE_META[currentUser.role]?.shortLabel} Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs sm:text-sm font-semibold shadow-lg shadow-orange-500/20 transition-all"
              >
                Login / Sign Up
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#0B1320] px-4 py-4 space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-[#F97316] text-white font-semibold' : 'text-slate-300 hover:bg-white/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-3 border-t border-white/10 flex flex-col gap-2">
              <Link
                to="/customer/dashboard"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-full bg-white/10 text-white text-sm font-semibold"
              >
                My Dashboard
              </Link>
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white text-sm font-semibold"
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

      <footer className="bg-[#080F1D] text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#FB923C] to-[#EA580C] flex items-center justify-center text-white">
                <Flame className="w-4 h-4 fill-current" />
              </div>
              <span className="font-heading font-extrabold text-white text-base">
                Flame<span className="text-[#FB923C]">Go</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Next-generation 3D LPG refill booking, real-time fleet tracking, and multi-role C&amp;F distribution ERP.
            </p>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-white text-xs uppercase tracking-wider mb-3">
              Customer Services
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/book-refill" className="hover:text-[#FB923C]">Book a Refill</Link></li>
              <li><Link to="/track-order" className="hover:text-[#FB923C]">Track Order (#FG123456)</Link></li>
              <li><Link to="/customer/dashboard" className="hover:text-[#FB923C]">Customer Dashboard</Link></li>
              <li><Link to="/support" className="hover:text-[#FB923C]">24×7 Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-white text-xs uppercase tracking-wider mb-3">
              Distribution ERP
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/services" className="hover:text-[#FB923C]">Our Services &amp; Network</Link></li>
              <li><Link to="/lpg-pricing" className="hover:text-[#FB923C]">State-wise Daily Pricing</Link></li>
              <li><Link to="/register" className="hover:text-[#FB923C]">Become a Distributor</Link></li>
              <li><Link to="/registration-status" className="hover:text-[#FB923C]">Track Registration</Link></li>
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
              className="inline-flex items-center gap-1.5 mt-3 text-xs font-semibold text-[#FB923C] hover:underline"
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
