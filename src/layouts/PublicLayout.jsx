import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ArrowRight, Flame, Home, Menu, Truck, User, X } from 'lucide-react';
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
    <div className="min-h-screen flex flex-col bg-[#FDF7F1] text-[#172033]">
      {/* Concept 1: FlameGo Seamless Warm Cream Header */}
      <header className="sticky top-0 z-40 bg-[#FDF7F1]/95 backdrop-blur-md border-b border-orange-100/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between gap-4">
          {/* FlameGo Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#FB923C] to-[#EA580C] flex items-center justify-center text-white shadow-sm">
              <Flame className="w-5 h-5 fill-current" />
            </div>
            <span className="font-heading font-extrabold text-xl sm:text-2xl tracking-tight text-[#172033]">
              Flame<span className="text-[#EA580C]">Go</span>
            </span>
          </Link>

          {/* Center Navigation Links matching Concept 1 */}
          <nav className="hidden lg:flex items-center gap-7">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#EA580C] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-1 after:h-0.5 after:bg-[#EA580C] after:rounded-full'
                      : 'text-slate-700 hover:text-[#EA580C]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right User Circle + Outlined Login/Sign Up Pill matching Concept 1 */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/customer/dashboard"
              aria-label="Customer Dashboard"
              title="Open Customer Dashboard"
              className="w-9 h-9 rounded-full border border-slate-300 bg-white flex items-center justify-center text-slate-700 hover:border-[#EA580C] hover:text-[#EA580C] transition-colors shadow-sm"
            >
              <User className="w-4 h-4" />
            </Link>

            {isAuthenticated && currentUser ? (
              <button
                type="button"
                onClick={() => navigate(portalPath)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full border border-[#FDBA74] bg-white text-[#EA580C] hover:bg-orange-50 text-sm font-semibold transition-colors shadow-sm"
              >
                <span>{ROLE_META[currentUser.role]?.shortLabel} Portal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Link
                to="/login"
                className="px-5 py-2 rounded-full border border-[#FDBA74] bg-white text-[#EA580C] hover:bg-orange-50 text-sm font-semibold transition-colors shadow-sm"
              >
                Login / Sign Up
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-orange-100/60"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-orange-100 bg-white px-4 py-4 space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-orange-50 text-[#EA580C] font-semibold' : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-3 border-t border-slate-100 flex flex-col gap-2">
              <Link
                to="/customer/dashboard"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-full bg-orange-50 text-[#EA580C] text-sm font-semibold"
              >
                Customer Dashboard
              </Link>
              {isAuthenticated && currentUser ? (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate(portalPath);
                  }}
                  className="w-full text-center px-4 py-2.5 rounded-full border border-[#FDBA74] text-[#EA580C] text-sm font-semibold"
                >
                  Open {ROLE_META[currentUser.role]?.shortLabel} Portal →
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-full border border-[#FDBA74] text-[#EA580C] text-sm font-semibold"
                >
                  Login / Sign Up
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Clean Warm Enterprise Footer */}
      <footer className="bg-[#101D30] text-slate-300 border-t border-white/10 pb-20 lg:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#FB923C] to-[#EA580C] flex items-center justify-center text-white">
                <Flame className="w-4 h-4 fill-current" />
              </div>
              <span className="font-heading font-extrabold text-white text-base">
                Flame<span className="text-[#FB923C]">Go</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              India&apos;s trusted LPG refill booking, 3D product showcase, and multi-role C&amp;F distribution ERP platform.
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

      {/* Mobile Bottom Navigation Bar (< lg) matching FlameGo Warm Cream UI */}
      <nav
        aria-label="Mobile quick navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-lg border-t border-orange-100 px-2 py-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(23,32,51,0.08)]"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {[
            { to: '/', label: 'Home', icon: Home, end: true },
            { to: '/book-refill', label: 'Refill', icon: Flame },
            { to: '/track-order', label: 'Track', icon: Truck },
            {
              to: isAuthenticated && currentUser ? portalPath : '/customer/dashboard',
              label: isAuthenticated && currentUser ? 'Portal' : 'Profile',
              icon: User,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 px-2 text-[11px] font-semibold transition-all ${
                    isActive
                      ? 'bg-orange-50 text-[#EA580C]'
                      : 'text-slate-600 hover:text-[#EA580C]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#EA580C]' : 'text-slate-500'}`} />
                    <span className="truncate max-w-full">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
