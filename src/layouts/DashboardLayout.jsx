import React, { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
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
  FileSpreadsheet,
  FileText,
  Flame,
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
    { to: '/admin/empty-cylinders', label: 'Empty Cylinders', icon: RefreshCw },
    { to: '/admin/payments', label: 'Payment Monitoring', icon: CreditCard },
    { to: '/admin/invoices', label: 'Invoices', icon: FileText },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { to: '/admin/notifications', label: 'Notifications', icon: Bell },
    { to: '/admin/roles', label: 'Roles & Permissions', icon: Shield },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: Activity },
    { to: '/admin/settings', label: 'System Settings', icon: Settings },
  ],
  [ROLES.CNF_AGENT]: [
    { to: '/cnf/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/cnf/orders', label: 'Assigned Orders', icon: ClipboardList },
    { to: '/cnf/inventory', label: 'Warehouse Inventory', icon: Warehouse },
    { to: '/cnf/dispatch', label: 'Dispatch & Challans', icon: Truck },
    { to: '/cnf/dealers', label: 'Dealer Allocation', icon: Store },
    { to: '/cnf/transfers', label: 'Stock Transfers', icon: RefreshCw },
    { to: '/cnf/reports', label: 'Operational Reports', icon: FileSpreadsheet },
  ],
  [ROLES.DEALER]: [
    { to: '/dealer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/dealer/orders', label: 'Assigned Orders', icon: ClipboardList },
    { to: '/dealer/shipments', label: 'Incoming Shipments', icon: Truck },
    { to: '/dealer/inventory', label: 'Cylinder Stock', icon: Package },
    { to: '/dealer/movements', label: 'Stock Movements', icon: RefreshCw },
    { to: '/dealer/notifications', label: 'Notifications', icon: Bell },
    { to: '/dealer/profile', label: 'Dealer Profile', icon: Store },
  ],
  [ROLES.ACCOUNTS]: [
    { to: '/accounts/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/accounts/verifications', label: 'Payment Approvals', icon: CheckSquare },
    { to: '/accounts/reconciliation', label: 'Reconciliation', icon: Award },
    { to: '/accounts/history', label: 'Payment History', icon: CreditCard },
    { to: '/accounts/invoices', label: 'Invoices', icon: FileText },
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

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleReset = () => {
    resetDemoData();
    toast.success('Demo data restored', 'All mock orders, pricing, and accounts balances reset to baseline.');
  };

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full bg-navy-900 text-slate-300">
      <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
        <Link to="/" className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded bg-industrial-orange flex items-center justify-center text-white shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <span className="font-heading font-bold text-white text-sm block truncate">
                {BRAND.shortName}
              </span>
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                {roleInfo?.shortLabel} Portal
              </span>
            </div>
          )}
        </Link>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="text-slate-400 hover:text-white p-1"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-white/5"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => isMobile && setMobileOpen(false)}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-industrial-orange text-white font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </div>

      <div className="p-3 border-t border-white/10 space-y-2 shrink-0">
        {(!collapsed || isMobile) && (
          <div className="px-2.5 py-2 rounded bg-navy-800/80 border border-white/5">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Active Entity</p>
            <p className="text-xs font-semibold text-white truncate mt-0.5">{currentUser?.entityName}</p>
            <p className="text-[11px] text-slate-400 truncate">{currentUser?.entityId}</p>
          </div>
        )}
        <Link
          to="/"
          className="flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5"
        >
          <Globe className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Public Website</span>}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-red-300 hover:text-white hover:bg-red-500/20"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-surface-bg">
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[68px]' : 'w-64'
        } sticky top-0 h-screen z-30`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-navy-950/60" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 max-w-[80vw] h-full z-10">
            <SidebarContent isMobile />
          </div>
        </div>
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky header */}
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-surface-border px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-md border border-surface-border text-navy-900 hover:bg-slate-50"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${roleInfo?.badgeColor}`}>
                  {roleInfo?.label}
                </span>
                <span className="hidden sm:inline text-xs text-ink-secondary truncate">
                  {currentUser?.entityName} • {currentUser?.state}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Demo Role Switcher */}
            <div className="flex items-center gap-1.5">
              <label htmlFor="demo-role-switch" className="hidden md:inline text-xs font-medium text-ink-secondary">
                Demo Role:
              </label>
              <select
                id="demo-role-switch"
                value={role}
                onChange={(e) => handleRoleSwitch(e.target.value)}
                className="text-xs font-semibold bg-slate-50 border border-surface-border rounded-md px-2.5 py-1.5 text-navy-900 focus:outline-none focus:ring-2 focus:ring-industrial-orange/30"
              >
                <option value={ROLES.CUSTOMER}>Customer (FlameGo)</option>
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
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-surface-border text-xs font-medium text-ink-secondary hover:text-navy-900 hover:bg-slate-50"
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
                if (target) navigate(target);
              }}
              aria-label="Notifications"
              className="relative p-2 rounded-md border border-surface-border text-navy-900 hover:bg-slate-50"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-industrial-orange text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-surface-border">
              <div className="w-8 h-8 rounded-full bg-navy-900 text-white text-xs font-bold flex items-center justify-center">
                {currentUser?.name
                  ?.split(' ')
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div className="hidden xl:block text-left">
                <p className="text-xs font-semibold text-navy-900 leading-tight">{currentUser?.name}</p>
                <p className="text-[11px] text-ink-secondary leading-tight">{currentUser?.designation}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

