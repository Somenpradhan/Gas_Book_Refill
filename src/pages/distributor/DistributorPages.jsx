import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  CreditCard,
  Cylinder,
  FileText,
  IndianRupee,
  Package,
  Plus,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime, formatINR } from '../../utils/formatters';
import { DataTable } from '../../components/tables/DataTable';
import {
  Button,
  Card,
  MetricCard,
  PageHeader,
  StatusBadge,
} from '../../components/ui/Primitives';
import { useToast } from '../../components/ui/ToastProvider';
import { PaymentGatewayModal } from '../../features/payments/PaymentGatewayModal';

const MONTHLY_EXPENDITURE = [
  { month: 'Jul', Domestic: 420000, Commercial: 280000 },
  { month: 'Aug', Domestic: 485000, Commercial: 310000 },
  { month: 'Sep', Domestic: 460000, Commercial: 340000 },
  { month: 'Oct', Domestic: 540000, Commercial: 390000 },
  { month: 'Nov', Domestic: 590000, Commercial: 420000 },
  { month: 'Dec', Domestic: 615000, Commercial: 465000 },
];

export function DistributorDashboard() {
  const navigate = useNavigate();
  const {
    currentUser,
    distributors,
    purchaseOrders,
    payments,
    pricing,
    notifications,
    getEffectiveDiscount,
  } = useAppStore();

  const [payModalPO, setPayModalPO] = useState(null);

  const dist = useMemo(
    () => distributors.find((d) => d.id === currentUser?.entityId) || distributors[0],
    [distributors, currentUser]
  );

  const myOrders = useMemo(
    () => purchaseOrders.filter((p) => p.distributorId === dist?.id),
    [purchaseOrders, dist]
  );

  const myPayments = useMemo(
    () => payments.filter((p) => p.distributorId === dist?.id),
    [payments, dist]
  );

  const pendingOrders = myOrders.filter(
    (p) => !['Completed', 'Cancelled', 'Rejected'].includes(p.status)
  );
  const awaitingPayPO = myOrders.find((p) => p.status === 'Awaiting Payment');

  const totalFilled = Object.values(dist?.filledStock || {}).reduce((a, b) => a + b, 0);
  const totalEmpty = Object.values(dist?.emptyStock || {}).reduce((a, b) => a + b, 0);

  const outstandingAmount = myOrders
    .filter((p) => ['Approved', 'Awaiting Payment'].includes(p.status))
    .reduce((acc, p) => acc + p.totalAmount, 0);

  const approvedPaidAmount = myPayments
    .filter((p) => p.accountsStatus === 'Approved')
    .reduce((acc, p) => acc + p.amount, 0);

  const todayDomPrice = pricing.find(
    (p) => p.state === dist?.state && p.category === 'Domestic' && p.capacity === '14.2 kg'
  );
  const domDiscount =
    todayDomPrice && dist
      ? getEffectiveDiscount(dist.id, 'Domestic', todayDomPrice.referencePrice) ?? todayDomPrice.defaultDiscount
      : 300;
  const netDomPrice = todayDomPrice ? todayDomPrice.referencePrice - domDiscount : 650;

  const recentNotifs = notifications
    .filter((n) => n.role === 'all' || n.role === currentUser?.role)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${dist?.businessName}`}
        subtitle={`Distributor ID: ${dist?.id} • Territory: ${dist?.city}, ${dist?.state}`}
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate('/distributor/pricing')}>
              <IndianRupee className="w-4 h-4" /> Today&apos;s Prices
            </Button>
            <Button variant="accent" onClick={() => navigate('/distributor/purchase-orders')}>
              <Plus className="w-4 h-4" /> Create Purchase Order
            </Button>
          </>
        }
      />

      {/* Quick Actions Strip */}
      <Card className="p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-ink-secondary mb-3">Quick Actions</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            { label: 'Create Purchase Order', icon: ShoppingCart, onClick: () => navigate('/distributor/purchase-orders') },
            { label: "Check Today's Prices", icon: IndianRupee, onClick: () => navigate('/distributor/pricing') },
            { label: 'Purchase Empty Cylinders', icon: Cylinder, onClick: () => navigate('/distributor/empty-cylinders') },
            {
              label: 'Make Payment',
              icon: CreditCard,
              onClick: () => (awaitingPayPO ? setPayModalPO(awaitingPayPO) : navigate('/distributor/payments')),
            },
            { label: 'Download Invoice', icon: FileText, onClick: () => navigate('/distributor/invoices') },
            { label: 'Track Shipment', icon: Truck, onClick: () => navigate('/distributor/tracking') },
          ].map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.label}
                type="button"
                onClick={qa.onClick}
                className="flex items-center gap-2 p-2.5 rounded-md border border-surface-border bg-slate-50/70 hover:border-industrial-orange hover:bg-orange-50/50 text-left text-xs font-semibold text-navy-900 transition-colors"
              >
                <Icon className="w-4 h-4 text-industrial-orange shrink-0" />
                <span className="truncate">{qa.label}</span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Purchase Orders"
          value={myOrders.length}
          subtitle={`${pendingOrders.length} active / pending`}
          icon={ShoppingCart}
        />
        <MetricCard
          title="Available Gas Stock"
          value={`${totalFilled} cyl`}
          subtitle={`${totalEmpty} empty shells on hand`}
          icon={Package}
        />
        <MetricCard
          title="Outstanding Payments"
          value={formatINR(outstandingAmount)}
          subtitle={`Approved Paid: ${formatINR(approvedPaidAmount)}`}
          icon={CreditCard}
          accent
        />
        <MetricCard
          title={`Today's ${dist?.state} 14.2kg`}
          value={formatINR(netDomPrice)}
          subtitle={`Ref ${formatINR(todayDomPrice?.referencePrice || 950)} − Disc ${formatINR(domDiscount)}`}
          icon={IndianRupee}
          trend="Locked on PO"
          trendPositive
        />
      </div>

      {/* Charts + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8 p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-4">
            Monthly Purchase &amp; Expenditure Analytics (INR)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_EXPENDITURE}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip formatter={(val) => formatINR(val)} />
                <Legend />
                <Bar dataKey="Domestic" fill="#101D30" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Commercial" fill="#F97316" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-navy-900 font-heading flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-industrial-orange" /> Announcements
              </h3>
              <button
                type="button"
                onClick={() => navigate('/distributor/notifications')}
                className="text-xs font-semibold text-industrial-orange hover:underline"
              >
                View All
              </button>
            </div>
            <div className="space-y-2.5">
              {recentNotifs.map((n) => (
                <div key={n.id} className="p-3 rounded-md bg-slate-50 border border-surface-border text-xs">
                  <p className="font-semibold text-navy-900">{n.title}</p>
                  <p className="text-ink-secondary mt-0.5 line-clamp-2">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Order Tracking + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-navy-900 font-heading">Active Order Tracking</h3>
            <button
              type="button"
              onClick={() => navigate('/distributor/tracking')}
              className="text-xs font-semibold text-industrial-orange hover:underline"
            >
              Track All
            </button>
          </div>
          <div className="space-y-2.5">
            {myOrders.slice(0, 4).map((po) => (
              <div key={po.id} className="p-3 rounded-md border border-surface-border flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-mono font-bold text-navy-900">{po.id}</p>
                  <p className="text-xs text-ink-secondary">
                    {po.quantity} × {po.capacity} ({po.category}) • {formatINR(po.totalAmount)}
                  </p>
                </div>
                <StatusBadge status={po.status} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-navy-900 font-heading">Recent Payment Transactions</h3>
            <button
              type="button"
              onClick={() => navigate('/distributor/payments')}
              className="text-xs font-semibold text-industrial-orange hover:underline"
            >
              Payment Ledger
            </button>
          </div>
          <div className="space-y-2.5">
            {myPayments.slice(0, 4).map((pay) => (
              <div key={pay.id} className="p-3 rounded-md border border-surface-border flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-mono font-bold text-navy-900">{pay.id} • {pay.poId}</p>
                  <p className="text-xs text-ink-secondary">
                    {pay.method} • {formatINR(pay.amount)}
                  </p>
                </div>
                <StatusBadge status={pay.accountsStatus} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <PaymentGatewayModal po={payModalPO} open={Boolean(payModalPO)} onClose={() => setPayModalPO(null)} />
    </div>
  );
}

export function DistributorInventoryPage() {
  const { currentUser, distributors } = useAppStore();
  const dist = distributors.find((d) => d.id === currentUser?.entityId) || distributors[0];

  const rows = Object.keys(dist.filledStock).map((cap) => ({
    capacity: cap,
    filled: dist.filledStock[cap] || 0,
    empty: dist.emptyStock[cap] || 0,
    total: (dist.filledStock[cap] || 0) + (dist.emptyStock[cap] || 0),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Distributor Cylinder Inventory"
        subtitle={`${dist.businessName} (${dist.id}) • Godown Stock Balance`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {rows.map((r) => (
          <Card key={r.capacity} className="p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-industrial-orange">{r.capacity}</p>
            <div className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-secondary">Filled LPG</span>
                <span className="font-bold text-navy-900 tabular-nums">{r.filled}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Empty Shells</span>
                <span className="font-semibold text-ink-primary tabular-nums">{r.empty}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-1.5">
                <span className="font-semibold text-ink-secondary">Total Assets</span>
                <span className="font-bold text-navy-900 tabular-nums">{r.total}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function DistributorPaymentsPage() {
  const { currentUser, purchaseOrders, payments } = useAppStore();
  const [payPO, setPayPO] = useState(null);

  const awaitingPOs = useMemo(
    () =>
      purchaseOrders.filter(
        (p) => p.distributorId === currentUser?.entityId && p.status === 'Awaiting Payment'
      ),
    [purchaseOrders, currentUser]
  );

  const myPayments = useMemo(
    () => payments.filter((p) => p.distributorId === currentUser?.entityId),
    [payments, currentUser]
  );

  const columns = useMemo(
    () => [
      { accessorKey: 'id', header: 'Payment ID', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
      { accessorKey: 'poId', header: 'PO Ref', cell: (i) => <span className="font-mono">{i.getValue()}</span> },
      { accessorKey: 'method', header: 'Method' },
      { accessorKey: 'transactionRef', header: 'Transaction Ref', cell: (i) => <span className="font-mono text-xs">{i.getValue()}</span> },
      { accessorKey: 'amount', header: 'Amount', cell: (i) => <span className="font-bold tabular-nums">{formatINR(i.getValue())}</span> },
      { accessorKey: 'gatewayStatus', header: 'Gateway Status', cell: (i) => <StatusBadge status={i.getValue()} /> },
      { accessorKey: 'accountsStatus', header: 'Accounts Approval', cell: (i) => <StatusBadge status={i.getValue()} /> },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments & Settlement"
        subtitle="Settle approved purchase orders and monitor gateway + Accounts verification statuses."
      />

      {awaitingPOs.length > 0 && (
        <Card className="p-5 border-orange-200 bg-orange-50/40">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-3">
            Purchase Orders Awaiting Payment ({awaitingPOs.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {awaitingPOs.map((po) => (
              <div
                key={po.id}
                className="bg-white p-4 rounded-lg border border-surface-border flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-mono font-bold text-sm text-navy-900">{po.id}</p>
                  <p className="text-xs text-ink-secondary">
                    {po.quantity} × {po.capacity} ({po.category}) • Payable {formatINR(po.totalAmount)}
                  </p>
                </div>
                <Button variant="accent" size="sm" onClick={() => setPayPO(po)}>
                  <CreditCard className="w-3.5 h-3.5" /> Pay Now
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="p-5">
        <h3 className="text-sm font-bold text-navy-900 font-heading mb-4">Payment Transaction Ledger</h3>
        <DataTable data={myPayments} columns={columns} searchPlaceholder="Search payment ID, PO, or UTR..." />
      </Card>

      <PaymentGatewayModal po={payPO} open={Boolean(payPO)} onClose={() => setPayPO(null)} />
    </div>
  );
}

export function DistributorTrackingPage() {
  const { currentUser, purchaseOrders } = useAppStore();
  const myOrders = useMemo(
    () => purchaseOrders.filter((p) => p.distributorId === currentUser?.entityId),
    [purchaseOrders, currentUser]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shipment & Order Tracking"
        subtitle="Real-time C&F dispatch status, vehicle assignments, delivery challans, and stage timelines."
      />

      <div className="space-y-4">
        {myOrders.map((po) => (
          <Card key={po.id} className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-surface-border">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-navy-900">{po.id}</span>
                  <StatusBadge status={po.status} />
                </div>
                <p className="text-xs text-ink-secondary mt-1">
                  {po.quantity} × {po.capacity} ({po.category}) • C&amp;F Hub: {po.assignedCnfName}
                </p>
              </div>
              <div className="text-right text-xs">
                {po.vehicleNumber ? (
                  <>
                    <p className="font-semibold text-navy-900">Vehicle: {po.vehicleNumber}</p>
                    <p className="text-ink-secondary">Challan: {po.challanNumber}</p>
                  </>
                ) : (
                  <span className="text-ink-secondary">Dispatch vehicle pending</span>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-4 text-xs">
              {po.history.map((h, i) => (
                <div key={i} className="flex items-center gap-1.5 text-ink-secondary">
                  <CheckCircle2 className="w-3.5 h-3.5 text-status-success shrink-0" />
                  <span className="font-semibold text-navy-900">{h.status}</span>
                  <span className="text-[11px]">({formatDateTime(h.at)})</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function NotificationsPage() {
  const { currentUser, notifications, markNotificationRead, markAllNotificationsRead } = useAppStore();
  const role = currentUser?.role;
  const visible = notifications.filter((n) => n.role === 'all' || n.role === role);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications & Announcements"
        subtitle="System alerts for daily pricing updates, purchase order transitions, and payment approvals."
        actions={
          <Button variant="secondary" size="sm" onClick={markAllNotificationsRead}>
            Mark All as Read
          </Button>
        }
      />

      <div className="space-y-3">
        {visible.map((n) => (
          <Card
            key={n.id}
            className={`p-4 flex items-start justify-between gap-4 ${
              !n.read ? 'border-l-4 border-l-industrial-orange' : ''
            }`}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-navy-900">{n.title}</span>
                {!n.read && (
                  <span className="px-1.5 py-0.5 rounded bg-orange-100 text-industrial-orange text-[10px] font-bold">
                    NEW
                  </span>
                )}
              </div>
              <p className="text-xs text-ink-secondary mt-1">{n.message}</p>
              <p className="text-[11px] text-slate-400 mt-1">{formatDateTime(n.createdAt)}</p>
            </div>
            {!n.read && (
              <Button variant="ghost" size="sm" onClick={() => markNotificationRead(n.id)}>
                Mark Read
              </Button>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}

export function ProfileSettingsPage() {
  const { currentUser, distributors } = useAppStore();
  const toast = useToast();
  const dist = distributors.find((d) => d.id === currentUser?.entityId);
  const [alertEmail, setAlertEmail] = useState(currentUser?.email || '');
  const [dailyPriceAlert, setDailyPriceAlert] = useState(true);

  return (
    <div className="space-y-6">
      <PageHeader title="Account Profile & Preferences" subtitle="Entity KYC record and operational alert preferences." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-3 text-sm">
          <h3 className="font-heading font-bold text-navy-900">Registered Profile</h3>
          <div className="grid grid-cols-2 gap-3 text-xs pt-2">
            <div>
              <span className="text-ink-secondary block">Contact Name</span>
              <span className="font-semibold text-navy-900">{currentUser?.name}</span>
            </div>
            <div>
              <span className="text-ink-secondary block">Entity ID</span>
              <span className="font-mono font-bold text-navy-900">{currentUser?.entityId}</span>
            </div>
            <div>
              <span className="text-ink-secondary block">Organization</span>
              <span className="font-semibold text-navy-900">{currentUser?.entityName}</span>
            </div>
            <div>
              <span className="text-ink-secondary block">State / Zone</span>
              <span className="font-semibold text-navy-900">{currentUser?.state}</span>
            </div>
            {dist && (
              <>
                <div>
                  <span className="text-ink-secondary block">GSTIN</span>
                  <span className="font-mono">{dist.gstin}</span>
                </div>
                <div>
                  <span className="text-ink-secondary block">PESO License</span>
                  <span className="font-mono">{dist.pesoLicense}</span>
                </div>
              </>
            )}
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h3 className="font-heading font-bold text-navy-900 text-sm">Notification Preferences</h3>
          <div>
            <label className="text-xs font-semibold block mb-1">Alert Delivery Email</label>
            <input
              value={alertEmail}
              onChange={(e) => setAlertEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-ink-primary">
            <input
              type="checkbox"
              checked={dailyPriceAlert}
              onChange={(e) => setDailyPriceAlert(e.target.checked)}
            />
            Receive daily 06:00 AM state LPG price revision alerts
          </label>
          <Button
            variant="primary"
            size="sm"
            onClick={() => toast.success('Preferences Saved', 'Notification settings updated.')}
          >
            Save Preferences
          </Button>
        </Card>
      </div>
    </div>
  );
}

