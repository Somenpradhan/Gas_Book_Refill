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
import { erpService } from '../../services/apiClient';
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
    <div className="flex h-full flex-col overflow-hidden bg-[#0B1220] text-slate-300">
      <div className="h-[76px] shrink-0 border-b border-white/10 px-5 flex items-center justify-between">
        <Link to="/" className="group flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300">
          <span className="rounded-xl bg-white px-2.5 py-1 shadow-sm transition-transform duration-200 group-hover:-translate-y-0.5">
            <img src="/images/bharat-fuel-logo.png" alt="Bharat Fuel" className="h-9 w-auto object-contain" />
          </span>
          <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Customer hub</span>
        </Link>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="grid h-11 w-11 place-items-center rounded-xl text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <nav aria-label="Customer portal navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">My account</p>
        {CUSTOMER_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => isMobile && setMobileOpen(false)}
              className={({ isActive }) =>
                `group flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white shadow-lg shadow-orange-950/25'
                    : 'text-slate-400 hover:bg-white/[0.07] hover:text-white'
                }`
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <button
          type="button"
          onClick={async () => {
            await erpService.logout();
            navigate('/login');
          }}
          className="mt-4 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          <span>Sign out</span>
        </button>
      </nav>

      <div className="shrink-0 border-t border-white/10 bg-white/[0.025] p-4">
        <label htmlFor="customer-portal-switch" className="mb-2 block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
          Workspace
        </label>
        <select
          id="customer-portal-switch"
          value={ROLES.CUSTOMER}
          onChange={(e) => handleRoleSwitch(e.target.value)}
          className="min-h-11 w-full rounded-xl border border-white/10 bg-white/[0.07] px-3 text-xs font-semibold text-white outline-none transition focus:border-orange-300 focus:ring-2 focus:ring-orange-300/30"
        >
          <option value={ROLES.CUSTOMER}>Customer (Bharat Fuel)</option>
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
    <div className="min-h-screen bg-[#FDF7F1]/50 text-[#172033] lg:flex">
      <a href="#main-content" className="sr-only fixed left-4 top-4 z-[100] rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white focus:not-sr-only focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-400/40">
        Skip to customer workspace
      </a>
      <aside className="hidden h-screen w-[272px] shrink-0 lg:sticky lg:top-0 lg:block">
        <SidebarBody />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Customer navigation">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 cursor-default bg-slate-950/60 backdrop-blur-[2px]"
          />
          <div className="relative z-10 h-full w-[min(272px,86vw)] shadow-2xl">
            <SidebarBody isMobile />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-xl sm:px-8">
          <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3 sm:max-w-xl">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="relative hidden flex-1 sm:block">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  aria-label="Search bookings or order ID"
                  placeholder="Search bookings or an order ID"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                      navigate(`/track-order?id=${encodeURIComponent(e.currentTarget.value.trim())}`);
                    }
                  }}
                  className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Link
                to="/book-refill"
                className="hidden min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-4 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:from-orange-600 hover:to-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 sm:inline-flex"
              >
                <span className="text-base leading-none">+</span> Book refill
              </Link>
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => toast.info('Active Delivery Alert', 'Order #BF123456 is Out for Delivery today.')}
                className="relative grid h-11 w-11 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-orange-200 hover:bg-orange-50 hover:text-[#EA580C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C]"
              >
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-500 ring-2 ring-white" />
              </button>
              <div className="flex items-center gap-2 border-l border-slate-200 pl-2 sm:gap-3 sm:pl-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#FB923C] to-[#EA580C] text-xs font-extrabold text-white shadow-lg shadow-orange-950/15">
                  {activeName
                    .split(' ')
                    .map((w) => w[0])
                    .slice(0, 2)
                    .join('')}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="max-w-[150px] truncate text-sm font-bold text-slate-900 leading-tight">{activeName}</p>
                  <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Customer account</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 pb-24 outline-none sm:px-8 sm:py-8 sm:pb-24 lg:pb-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Fixed 4-Tab Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="Customer mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0B1220]/95 backdrop-blur-lg border-t border-white/10 px-2 py-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(11,18,32,0.28)]"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {[
            { to: '/customer/dashboard', label: 'Home', icon: LayoutDashboard },
            { to: '/customer/bookings', label: 'Bookings', icon: Calendar },
            { to: '/customer/payments', label: 'Payments', icon: CreditCard },
            { to: '/customer/profile', label: 'Profile', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 px-2 text-[11px] font-semibold transition-all ${
                    isActive
                      ? 'bg-[#17253B] text-white shadow-[inset_0_0_0_1px_rgba(251,146,60,0.4)]'
                      : 'text-slate-400 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#FB923C]' : ''}`} />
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
            <h2 className="font-heading font-bold text-base text-[#172033]">Recent Bookings</h2>
            <Link
              to="/customer/bookings"
              className="text-xs font-semibold text-[#EA580C] hover:underline inline-flex items-center gap-1"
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
                className="w-full text-left p-3.5 rounded-xl border border-slate-100 hover:border-orange-200 bg-slate-50/70 hover:bg-orange-50/40 transition-colors flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                    <Flame className="w-5 h-5 text-[#EA580C]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold font-mono text-[#172033]">#{b.id}</p>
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

        {/* Stay Safe Promotional Card matching Concept 1 */}
        <div className="lg:col-span-5 rounded-2xl border border-orange-200 bg-gradient-to-br from-[#FFF7ED] via-[#FFEDD5] to-[#FED7AA] p-6 relative overflow-hidden">
          <div className="relative z-10 max-w-[65%] space-y-2.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#C2410C]">
              <ShieldAlert className="w-3.5 h-3.5" /> Safety First
            </span>
            <h3 className="font-heading font-extrabold text-xl text-[#172033] leading-snug">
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
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA580C] hover:underline pt-1"
            >
              Learn More <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <img
            src="/images/bharat-fuel-hero-marble.jpg"
            alt="Bharat Fuel LPG cylinder safety"
            className="w-32 h-36 object-cover object-[84%_center] rounded-xl shadow-sm absolute -right-2 -bottom-2 border-2 border-white"
          />
        </div>
      </div>

      <Modal
        open={safetyModal}
        onClose={() => setSafetyModal(false)}
        title="Essential LPG Cylinder Safety Checklist"
        size="md"
        footer={
          <Button variant="accent" onClick={() => setSafetyModal(false)}>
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

  const downloadClientDoc = async (b, kind) => {
    const { documentService } = await import('../../services/documentService');
    const unitPrice = Number(b.amount || 950);
    const gstRate = b.cylinderType?.includes('19') || b.cylinderType?.includes('47') ? 18 : 5;
    const taxable = Number((unitPrice / (1 + gstRate / 100)).toFixed(2));
    const taxAmt = Number((unitPrice - taxable).toFixed(2));
    if (kind === 'receipt') {
      documentService.downloadPdf(
        'payment_receipt',
        {
          receiptNumber: `RCPT-${b.id}`,
          receiptDate: b.shortDate || '2026-12-28',
          partyType: 'Client / Consumer',
          payerName: `${b.customerName} (Consumer #${b.consumerNumber})`,
          payerAddress: b.address,
          payerGstin: 'B2C Domestic Consumer',
          amountReceived: unitPrice,
          paymentMethod: b.paymentMethod || 'UPI',
          transactionRef: `UPI-${b.id}`,
          poId: b.id,
          invoiceNumber: `INV-${b.id}`,
          receivedBy: 'Bharat Fuel Consumer Billing Desk',
        },
        `Receipt-${b.id}`
      );
      return;
    }
    documentService.downloadPdf(
      'tax_invoice',
      {
        invoiceNumber: `INV-${b.id}`,
        invoiceType: b.cylinderType?.includes('19') ? 'Commercial LPG Invoice' : 'Domestic LPG Invoice',
        invoiceDate: b.createdAt?.slice(0, 10) || '2026-12-28',
        poId: b.id,
        recipientType: 'Client / Consumer Refill',
        distributorName: `${b.customerName} (ID: ${b.consumerNumber})`,
        distributorGstin: 'Unregistered Consumer',
        billingAddress: b.address,
        deliveryAddress: b.address,
        placeOfSupply: b.state || 'Odisha',
        items: [
          {
            description: `${b.provider} — ${b.cylinderType}`,
            hsn: '27111900',
            quantity: 1,
            unit: 'CYL',
            unitPrice: taxable,
            gstRate,
            taxAmount: taxAmt,
            taxableAmount: taxable,
          },
        ],
        taxBreakdown: [
          { type: 'CGST', taxableAmount: taxable, rate: gstRate / 2, taxAmount: Number((taxAmt / 2).toFixed(2)) },
          { type: 'SGST', taxableAmount: taxable, rate: gstRate / 2, taxAmount: Number((taxAmt / 2).toFixed(2)) },
        ],
        handlingCharges: 0,
        taxLabel: `GST ${gstRate}% (Included)`,
        taxAmount: taxAmt,
        grandTotal: unitPrice,
        paymentRef: `${b.paymentMethod || 'UPI'} • ${b.id}`,
        paymentStatus: 'Paid',
        signatory: `${b.assignedDealer || 'Bharat Fuel Authorised Partner'}`,
      },
      `Invoice-${b.id}`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-extrabold text-2xl text-[#111827]">My Bookings</h1>
          <p className="text-xs text-slate-500">All cylinder refill bookings placed on your account</p>
        </div>
        <Link
          to="/book-refill"
          className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white text-xs font-semibold"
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
              <p className="font-mono font-bold text-sm text-[#172033]">#{b.id} • {b.provider}</p>
              <p className="text-xs text-slate-500">{b.cylinderType} • {b.bookingTime}</p>
              <p className="text-xs text-slate-600 mt-0.5">{b.address}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-sm tabular-nums mr-1">{formatINR(b.amount)}</span>
              <button
                type="button"
                onClick={() => downloadClientDoc(b, 'receipt')}
                className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100"
              >
                Receipt PDF
              </button>
              <button
                type="button"
                onClick={() => downloadClientDoc(b, 'invoice')}
                className="px-3 py-1.5 rounded-full bg-slate-100 text-[#101D30] text-xs font-semibold hover:bg-slate-200"
              >
                Invoice PDF
              </button>
              <button
                type="button"
                onClick={() => navigate(`/track-order?id=${b.id}`)}
                className="px-3.5 py-1.5 rounded-full bg-orange-50 text-[#EA580C] text-xs font-semibold hover:bg-orange-100"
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
              <th className="py-2.5 pr-4">Supply Plan</th>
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
          variant="accent"
          className="rounded-full"
          onClick={() => toast.success('Profile Saved', 'Customer preferences updated.')}
        >
          Save Profile
        </Button>
      </Card>
    </div>
  );
}

