import React, { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Calendar,
  CreditCard,
  Flame,
  Headphones,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import { ROLE_META, ROLES } from '../../config/brand';
import { useAppStore } from '../../store/useAppStore';
import { formatINR } from '../../utils/formatters';
import { Button, Card, Modal } from '../../components/ui/Primitives';
import { useToast } from '../../components/ui/ToastProvider';

const CUSTOMER_NAV = [
  { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/customer/bookings', label: 'My Bookings', icon: Calendar },
  { to: '/customer/payments', label: 'Payment History', icon: CreditCard },
  { to: '/customer/profile', label: 'Profile Settings', icon: Settings },
  { to: '/support', label: 'Support', icon: Headphones },
];

export function CustomerLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, switchDemoRole, logout } = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();

  const activeName = currentUser?.role === ROLES.CUSTOMER ? currentUser.name : 'Somen Pradhan';

  const handleRoleSwitch = (nextRole) => {
    const user = switchDemoRole(nextRole);
    if (user) {
      toast.info(`Switched to ${ROLE_META[nextRole].label}`, `Logged in as ${user.name}`);
      navigate(ROLE_META[nextRole].homePath);
    }
  };

  const SidebarBody = ({ isMobile = false }) => (
    <div className="flex flex-col h-full bg-[#111318] text-slate-300">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#DC2626] flex items-center justify-center text-white">
            <Flame className="w-4 h-4 fill-current" />
          </div>
          <span className="font-heading font-extrabold text-lg text-white">
            Flame<span className="text-[#EF4444]">Go</span>
          </span>
        </Link>
        {isMobile && (
          <button type="button" onClick={() => setMobileOpen(false)} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="flex-1 py-4 px-3 space-y-1">
        {CUSTOMER_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => isMobile && setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#DC2626] text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 mt-2"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>

      <div className="p-3 border-t border-white/10">
        <p className="text-[10px] uppercase tracking-wider text-slate-500 px-2 mb-1.5">Switch ERP Portal</p>
        <select
          value={ROLES.CUSTOMER}
          onChange={(e) => handleRoleSwitch(e.target.value)}
          className="w-full bg-[#1C1F26] border border-white/10 text-xs text-white rounded-lg px-2.5 py-2"
        >
          <option value={ROLES.CUSTOMER}>Customer (FlameGo)</option>
          <option value={ROLES.SUPER_ADMIN}>Super Admin ERP</option>
          <option value={ROLES.DISTRIBUTOR}>Distributor ERP</option>
          <option value={ROLES.CNF_AGENT}>C&amp;F Agent ERP</option>
          <option value={ROLES.DEALER}>Dealer ERP</option>
          <option value={ROLES.ACCOUNTS}>Accounts Dept. ERP</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F9FAFB] text-[#111827]">
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        <SidebarBody />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative w-60 h-full z-10">
            <SidebarBody isMobile />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top White Bar matching Concept 1 Screen 4 */}
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-slate-200"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="relative flex-1 hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search bookings or order ID..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                    navigate(`/track-order?id=${encodeURIComponent(e.currentTarget.value.trim())}`);
                  }
                }}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:border-[#DC2626]"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/book-refill"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold"
            >
              + Book Refill
            </Link>
            <button
              type="button"
              aria-label="Notifications"
              className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
            >
              <Bell className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-[#DC2626] text-white text-xs font-bold flex items-center justify-center">
                SP
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-[#111827] leading-tight">{activeName}</p>
                <p className="text-[11px] text-slate-500 leading-tight">Customer</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export function CustomerDashboardPage() {
  const { refillBookings } = useAppStore();
  const navigate = useNavigate();
  const [safetyModal, setSafetyModal] = useState(false);

  const list = refillBookings || [];
  const totalCount = list.length;
  const pendingCount = list.filter((b) => b.status !== 'Delivered').length;
  const deliveredCount = list.filter((b) => b.status === 'Delivered').length;
  const totalSpent = list.reduce((sum, b) => sum + Number(b.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#111827]">
          Welcome Back!
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">Manage your bookings and account</p>
      </div>

      {/* 4 Stat Cards matching Concept 1 Screen 4 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 rounded-2xl border-slate-200/80">
          <p className="text-3xl font-extrabold font-heading text-[#111827] tabular-nums">{totalCount}</p>
          <p className="text-xs font-semibold text-slate-500 mt-1">Total Bookings</p>
        </Card>
        <Card className="p-5 rounded-2xl border-slate-200/80">
          <p className="text-3xl font-extrabold font-heading text-[#EA580C] tabular-nums">{pendingCount}</p>
          <p className="text-xs font-semibold text-slate-500 mt-1">Pending</p>
        </Card>
        <Card className="p-5 rounded-2xl border-slate-200/80">
          <p className="text-3xl font-extrabold font-heading text-[#111827] tabular-nums">{deliveredCount}</p>
          <p className="text-xs font-semibold text-slate-500 mt-1">Delivered</p>
        </Card>
        <Card className="p-5 rounded-2xl border-slate-200/80">
          <p className="text-3xl font-extrabold font-heading text-[#111827] tabular-nums">
            {formatINR(totalSpent)}
          </p>
          <p className="text-xs font-semibold text-slate-500 mt-1">Total Spent</p>
        </Card>
      </div>

      {/* Lower 2-Column Layout matching Concept 1 Screen 4 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Bookings */}
        <Card className="lg:col-span-7 p-5 sm:p-6 rounded-2xl border-slate-200/80">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-bold text-base text-[#111827]">Recent Bookings</h2>
            <Link
              to="/customer/bookings"
              className="text-xs font-semibold text-[#DC2626] hover:underline inline-flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {list.slice(0, 3).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => navigate(`/track-order?id=${b.id}`)}
                className="w-full text-left p-3.5 rounded-xl border border-slate-100 hover:border-rose-200 bg-slate-50/70 hover:bg-rose-50/30 transition-colors flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <Flame className="w-5 h-5 text-[#DC2626]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold font-mono text-[#111827]">#{b.id}</p>
                    <p className="text-xs text-slate-500">
                      {b.shortDate} • {b.cylinderType.replace(' (Domestic)', '').replace(' (Commercial)', '')}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    b.status === 'Delivered'
                      ? 'bg-emerald-50 text-[#16865C] border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {b.status}
                </span>
              </button>
            ))}
          </div>
        </Card>

        {/* Stay Safe Promotional Card matching Concept 1 Screen 4 */}
        <div className="lg:col-span-5 rounded-2xl border border-rose-200 bg-gradient-to-br from-[#FFF1F2] via-[#FFE4E6] to-[#FECDD3] p-6 relative overflow-hidden">
          <div className="relative z-10 max-w-[65%] space-y-2.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#B91C1C]">
              <ShieldAlert className="w-3.5 h-3.5" /> Safety First
            </span>
            <h3 className="font-heading font-extrabold text-xl text-[#111827] leading-snug">
              Stay Safe
              <br />
              Follow LPG Safety Tips
            </h3>
            <p className="text-xs text-slate-600">
              Always check the safety cap seal and regulator gasket before connecting a new refill.
            </p>
            <button
              type="button"
              onClick={() => setSafetyModal(true)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626] hover:underline pt-1"
            >
              Learn More <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <img
            src="/images/flamego-cylinder-studio.jpg"
            alt="LPG safety cylinder"
            className="w-32 h-36 object-cover rounded-xl shadow-sm absolute -right-2 -bottom-2 border-2 border-white"
          />
        </div>
      </div>

      <Modal
        open={safetyModal}
        onClose={() => setSafetyModal(false)}
        title="Essential LPG Cylinder Safety Checklist"
        size="md"
        footer={
          <Button variant="primary" className="bg-[#DC2626] border-[#DC2626]" onClick={() => setSafetyModal(false)}>
            Got It
          </Button>
        }
      >
        <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
          <li>1. Always keep your LPG cylinder upright on a flat, well-ventilated surface away from heat sources.</li>
          <li>2. Turn off the regulator knob every night and before leaving home.</li>
          <li>3. Never use a naked flame to check for gas leaks — apply soap solution and watch for bubbles.</li>
          <li>4. Inspect rubber Suraksha hoses regularly and replace every 24 months.</li>
        </ul>
      </Modal>
    </div>
  );
}

export function CustomerBookingsPage() {
  const { refillBookings } = useAppStore();
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-extrabold text-2xl text-[#111827]">My Bookings</h1>
          <p className="text-xs text-slate-500">All cylinder refill bookings placed on your account</p>
        </div>
        <Link
          to="/book-refill"
          className="px-4 py-2 rounded-full bg-[#DC2626] text-white text-xs font-semibold"
        >
          + New Booking
        </Link>
      </div>

      <Card className="p-5 space-y-3 rounded-2xl">
        {(refillBookings || []).map((b) => (
          <div
            key={b.id}
            className="p-4 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <p className="font-mono font-bold text-sm text-[#111827]">#{b.id} • {b.provider}</p>
              <p className="text-xs text-slate-500">{b.cylinderType} • {b.bookingTime}</p>
              <p className="text-xs text-slate-600 mt-0.5">{b.address}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-bold text-sm tabular-nums">{formatINR(b.amount)}</span>
              <button
                type="button"
                onClick={() => navigate(`/track-order?id=${b.id}`)}
                className="px-3.5 py-1.5 rounded-full bg-rose-50 text-[#DC2626] text-xs font-semibold hover:bg-rose-100"
              >
                Track →
              </button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

export function CustomerPaymentsPage() {
  const { refillBookings } = useAppStore();
  return (
    <div className="space-y-6">
      <h1 className="font-heading font-extrabold text-2xl text-[#111827]">Payment History</h1>
      <Card className="p-5 rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 uppercase">
              <th className="py-2.5 pr-4">Order ID</th>
              <th className="py-2.5 pr-4">Provider</th>
              <th className="py-2.5 pr-4">Method</th>
              <th className="py-2.5 pr-4">Date</th>
              <th className="py-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(refillBookings || []).map((b) => (
              <tr key={b.id}>
                <td className="py-3 pr-4 font-mono font-bold">#{b.id}</td>
                <td className="py-3 pr-4">{b.provider}</td>
                <td className="py-3 pr-4">{b.paymentMethod}</td>
                <td className="py-3 pr-4 text-slate-500">{b.shortDate}</td>
                <td className="py-3 text-right font-bold tabular-nums">{formatINR(b.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

export function CustomerProfilePage() {
  const toast = useToast();
  const [name, setName] = useState('Somen Pradhan');
  const [phone, setPhone] = useState('+91 98610 22310');
  const [consumerNo, setConsumerNo] = useState('17000482910451283');

  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="font-heading font-extrabold text-2xl text-[#111827]">Profile Settings</h1>
      <Card className="p-6 rounded-2xl space-y-4">
        <div>
          <label className="text-xs font-semibold block mb-1">Full Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl" />
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">Mobile Number</label>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl" />
        </div>
        <div>
          <label className="text-xs font-semibold block mb-1">Default 17-Digit Consumer Number</label>
          <input value={consumerNo} onChange={(e) => setConsumerNo(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl font-mono" />
        </div>
        <Button
          variant="primary"
          className="rounded-full bg-[#DC2626] border-[#DC2626] hover:bg-[#B91C1C]"
          onClick={() => toast.success('Profile Saved', 'Customer preferences updated.')}
        >
          Save Profile
        </Button>
      </Card>
    </div>
  );
}

