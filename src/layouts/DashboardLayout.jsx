import React, { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Award,
  BarChart3,
  Bell,
  Building2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  CreditCard,
  Cylinder,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Flame,
  FolderArchive,
  Globe,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  Percent,
  RefreshCw,
  Settings,
  Shield,
  ShoppingCart,
  Store,
  Truck,
  UserCheck,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import { BRAND, ROLE_META, ROLES } from '../config/brand';
import { erpService } from '../services/apiClient';
import { useAppStore } from '../store/useAppStore';
import { useToast } from '../components/ui/ToastProvider';

const MENU_BY_ROLE = {
  [ROLES.DISTRIBUTOR]: [
    { to: '/distributor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/distributor/purchase-orders', label: 'Purchase Orders', icon: ShoppingCart },
    { to: '/distributor/pricing', label: 'LPG Pricing', icon: IndianRupee },
    { to: '/distributor/empty-cylinders', label: 'Empty Cylinders', icon: Cylinder },
    { to: '/distributor/inventory', label: 'Inventory', icon: Package },
    { to: '/distributor/payments', label: 'Payments', icon: CreditCard },
    { to: '/distributor/invoices', label: 'Invoices', icon: FileText },
    { to: '/distributor/documents', label: 'Document Centre', icon: FolderArchive },
    { to: '/distributor/tracking', label: 'Shipment Tracking', icon: Truck },
    { to: '/distributor/notifications', label: 'Notifications', icon: Bell },
    { to: '/distributor/profile', label: 'Profile', icon: Building2 },
    { to: '/distributor/settings', label: 'Settings', icon: Settings },
  ],
  [ROLES.SUPER_ADMIN]: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/distributors', label: 'Distributors', icon: Users },
    { to: '/admin/registrations', label: 'Registration Approvals', icon: UserCheck },
    { to: '/admin/cnf-agents', label: 'C&F Agents', icon: Warehouse },
    { to: '/admin/dealers', label: 'Dealers', icon: Store },
    { to: '/admin/states', label: 'State Management', icon: MapPin },
    { to: '/admin/products', label: 'LPG Products', icon: Cylinder },
    { to: '/admin/pricing', label: 'Daily Pricing', icon: IndianRupee },
    { to: '/admin/discounts', label: 'Discount Control', icon: Percent },
    { to: '/admin/purchase-orders', label: 'Purchase Orders', icon: ShoppingCart },
    { to: '/admin/warehouses', label: 'Warehouse & Inventory', icon: Package },
    { to: '/admin/plant-operations', label: 'Plant & Refilling', icon: Flame },
    { to: '/admin/empty-cylinders', label: 'Empty Cylinders', icon: RefreshCw },
    { to: '/admin/payments', label: 'Payment Monitoring', icon: CreditCard },
    { to: '/admin/invoices', label: 'Invoices', icon: FileText },
    { to: '/admin/eway-bills', label: 'E-Way Bills', icon: FileCheck2 },
    { to: '/admin/complaints', label: 'Complaints & Exchanges', icon: AlertTriangle },
    { to: '/admin/documents', label: 'Document Centre', icon: FolderArchive },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/admin/notifications', label: 'Notifications', icon: Bell },
    { to: '/admin/roles', label: 'Roles & Permissions', icon: Shield },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: Activity },
    { to: '/admin/settings', label: 'System Settings', icon: Settings },
  ],
  [ROLES.CNF_AGENT]: [
    { to: '/cnf/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/cnf/orders', label: 'Assigned Orders', icon: ClipboardList },
    { to: '/cnf/plant-operations', label: 'Plant & Refilling', icon: Flame },
    { to: '/cnf/inventory', label: 'Warehouse Inventory', icon: Warehouse },
    { to: '/cnf/dispatch', label: 'Dispatch & Challans', icon: Truck },
    { to: '/cnf/eway-bills', label: 'E-Way Bills', icon: FileCheck2 },
    { to: '/cnf/dealers', label: 'Dealer Allocation', icon: Store },
    { to: '/cnf/transfers', label: 'Stock Transfers', icon: RefreshCw },
    { to: '/cnf/documents', label: 'Document Centre', icon: FolderArchive },
    { to: '/cnf/reports', label: 'Operational Reports', icon: FileSpreadsheet },
  ],
  [ROLES.DEALER]: [
    { to: '/dealer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/dealer/orders', label: 'Assigned Orders', icon: ClipboardList },
    { to: '/dealer/shipments', label: 'Incoming Shipments', icon: Truck },
    { to: '/dealer/inventory', label: 'Cylinder Stock', icon: Package },
    { to: '/dealer/movements', label: 'Stock Movements', icon: RefreshCw },
    { to: '/dealer/invoices', label: 'Tax Invoices', icon: FileText },
    { to: '/dealer/complaints', label: 'Complaints & Exchanges', icon: AlertTriangle },
    { to: '/dealer/documents', label: 'Document Centre', icon: FolderArchive },
    { to: '/dealer/notifications', label: 'Notifications', icon: Bell },
    { to: '/dealer/profile', label: 'Dealer Profile', icon: Store },
  ],
  [ROLES.ACCOUNTS]: [
    { to: '/accounts/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/accounts/verifications', label: 'Payment Approvals', icon: CheckSquare },
    { to: '/accounts/reconciliation', label: 'Reconciliation', icon: Award },
    { to: '/accounts/history', label: 'Payment History', icon: CreditCard },
    { to: '/accounts/invoices', label: 'Invoices & Notes', icon: FileText },
    { to: '/accounts/eway-bills', label: 'E-Way Bills', icon: FileCheck2 },
    { to: '/accounts/documents', label: 'Document Centre', icon: FolderArchive },
    { to: '/accounts/reports', label: 'Financial Reports', icon: BarChart3 },
  ],
};

export function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { currentUser, switchDemoRole, logout, notifications, resetDemoData } = useAppStore();
  const navigate = useNavigate();
  const toast = useToast();

  const role = currentUser?.role || ROLES.DISTRIBUTOR;
  const menuItems = MENU_BY_ROLE[role] || [];
  const roleInfo = ROLE_META[role];

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read && (n.role === 'all' || n.role === role)).length,
    [notifications, role]
  );

  const handleRoleSwitch = (nextRole) => {
    const user = switchDemoRole(nextRole);
    if (user) {
      toast.info(`Switched to ${ROLE_META[nextRole].label}`, `Logged in as ${user.name} (${user.entityName})`);
      navigate(ROLE_META[nextRole].homePath);
      setMobileOpen(false);
    }
  };

  const handleLogout = async () => {
    await erpService.logout();
    navigate('/login');
  };

  const handleReset = () => {
    resetDemoData();
    toast.success('Demo data restored', 'All mock orders, pricing, and accounts balances reset to baseline.');
  };

  const SidebarContent = ({ isMobile = false }) => (
    <div className="relative flex h-full flex-col overflow-hidden bg-navy-950 text-slate-300">
      <div className="pointer-events-none absolute -right-24 -top-20 h-56 w-56 rounded-full bg-blue-500/15 blur-3xl" />
      <div className="relative flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-4">
        <Link to="/" className="flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400/30">
          {collapsed && !isMobile ? (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
              <img src="/images/bharat-fuel-logo.png" alt="Bharat Fuel" className="h-full w-full object-contain" />
            </div>
          ) : (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="shrink-0 rounded-xl bg-white px-2 py-1 shadow-sm">
                <img src="/images/bharat-fuel-logo.png" alt="Bharat Fuel" className="h-8 w-auto object-contain" />
              </div>
              <span className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-blue-200/80">
                {roleInfo?.shortLabel}
              </span>
            </div>
          )}
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400/30"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400/30"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      <div className="relative flex-1 space-y-1 overflow-y-auto px-3 py-5">
        {(!collapsed || isMobile) && (
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.17em] text-slate-500">Workspace</p>
        )}
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => isMobile && setMobileOpen(false)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `group flex min-h-11 items-center gap-3 rounded-xl px-3 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400/30 sm:text-sm ${
                  isActive
                    ? 'bg-blue-500/20 text-white shadow-[inset_0_0_0_1px_rgba(96,165,250,0.2)]'
                    : 'text-slate-400 hover:bg-white/[0.07] hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </div>

      <div className="relative shrink-0 space-y-2 border-t border-white/10 p-3">
        {(!collapsed || isMobile) && (
          <div className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2.5">
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500">Active entity</p>
            <p className="mt-1 truncate text-xs font-bold text-white">{currentUser?.entityName}</p>
            <p className="mt-0.5 truncate font-mono text-[10px] text-slate-400">{currentUser?.entityId}</p>
          </div>
        )}
        <Link
          to="/"
          className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-xs font-semibold text-slate-400 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400/30"
        >
          <Globe className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Public Website</span>}
        </Link>
        {isMobile && (
          <button
            type="button"
            onClick={() => {
              handleReset();
              setMobileOpen(false);
            }}
            className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400/30"
          >
            <RefreshCw className="w-4 h-4 shrink-0" />
            <span>Reset Demo Data</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-xs font-semibold text-red-300 transition hover:bg-red-500/15 hover:text-red-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-400/30"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-surface-bg lg:flex">
      <a href="#main-content" className="sr-only fixed left-4 top-4 z-[100] rounded-xl bg-navy-900 px-4 py-3 text-sm font-bold text-white focus:not-sr-only focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-400/40">
        Skip to workspace
      </a>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[280px]'
        } sticky top-0 z-30 h-screen`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 cursor-default bg-navy-950/70 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-[280px] max-w-[86vw] shadow-2xl">
            <SidebarContent isMobile />
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky header */}
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between gap-3 border-b border-surface-border/90 bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-surface-border text-navy-900 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 lg:hidden"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="hidden text-[10px] font-bold uppercase tracking-[0.15em] text-ink-secondary sm:block">Operations workspace</p>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${roleInfo?.badgeColor}`}>
                  {roleInfo?.label || 'Control room'}
                </span>
                <span className="hidden max-w-[240px] truncate text-xs text-ink-secondary md:inline">
                  {currentUser?.entityName} • {currentUser?.state}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Demo Role Switcher */}
            <div className="flex items-center gap-1.5">
              <label htmlFor="demo-role-switch" className="hidden lg:inline text-xs font-semibold text-ink-secondary">
                Demo Role:
              </label>
              <select
                id="demo-role-switch"
                value={role}
                onChange={(e) => handleRoleSwitch(e.target.value)}
                className="h-10 max-w-[142px] rounded-xl border border-surface-border bg-slate-50 px-2.5 text-xs font-bold text-navy-900 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 sm:max-w-none"
              >
                <option value={ROLES.CUSTOMER}>Customer (Bharat Fuel)</option>
                <option value={ROLES.SUPER_ADMIN}>Super Admin</option>
                <option value={ROLES.DISTRIBUTOR}>Distributor</option>
                <option value={ROLES.CNF_AGENT}>C&amp;F Agent</option>
                <option value={ROLES.DEALER}>Dealer</option>
                <option value={ROLES.ACCOUNTS}>Accounts Dept.</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleReset}
              title="Reset demo state to baseline"
              className="hidden h-10 items-center gap-1.5 rounded-xl border border-surface-border px-3 text-xs font-bold text-ink-secondary transition hover:bg-slate-50 hover:text-navy-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 sm:inline-flex"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Reset Demo</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const target =
                  role === ROLES.DISTRIBUTOR
                    ? '/distributor/notifications'
                    : role === ROLES.SUPER_ADMIN
                    ? '/admin/notifications'
                    : role === ROLES.DEALER
                    ? '/dealer/notifications'
                    : null;
                if (target) {
                  navigate(target);
                } else {
                  const latest = notifications.find((n) => !n.read && (n.role === 'all' || n.role === role));
                  toast.info(
                    unreadCount > 0 ? `${unreadCount} Unread Alert(s)` : 'Notifications Up to Date',
                    latest?.title || 'No pending alerts for your workspace.'
                  );
                }
              }}
              aria-label="Notifications"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-surface-border text-navy-900 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-industrial-orange text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="hidden items-center gap-2 border-l border-surface-border pl-3 sm:flex">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-blue-700 text-xs font-bold text-white shadow-sm">
                {currentUser?.name
                  ?.split(' ')
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div className="hidden 2xl:block text-left">
                <p className="text-xs font-semibold text-navy-900 leading-tight">{currentUser?.name}</p>
                <p className="text-[11px] text-ink-secondary leading-tight">{currentUser?.designation}</p>
              </div>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1680px] flex-1 p-4 pb-24 outline-none sm:p-6 sm:pb-24 lg:p-8 lg:pb-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="Workspace mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#101D30]/95 backdrop-blur-lg border-t border-white/10 px-2 py-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(16,29,48,0.22)] no-print"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {menuItems.slice(0, 3).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 px-1.5 text-[11px] font-semibold transition-all ${
                    isActive
                      ? 'bg-[#1B2B44] text-white shadow-[inset_0_0_0_1px_rgba(251,146,60,0.35)]'
                      : 'text-slate-400 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#FB923C]' : ''}`} />
                    <span className="truncate max-w-full">{item.label.split(' ')[0]}</span>
                  </>
                )}
              </NavLink>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 px-1.5 text-[11px] font-semibold text-slate-400 hover:text-white transition-all"
          >
            <Menu className="w-4 h-4 shrink-0" />
            <span>Menu</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

