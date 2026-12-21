import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  CheckCircle2,
  CreditCard,
  Eye,
  IndianRupee,
  MapPin,
  Percent,
  Plus,
  Send,
  Shield,
  ShoppingCart,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ROLES } from '../../config/brand';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime, formatINR } from '../../utils/formatters';
import { DataTable } from '../../components/tables/DataTable';
import {
  Button,
  Card,
  MetricCard,
  Modal,
  PageHeader,
  StatusBadge,
} from '../../components/ui/Primitives';
import { useToast } from '../../components/ui/ToastProvider';

const REVENUE_TREND = [
  { month: 'Jul', Revenue: 1850000 },
  { month: 'Aug', Revenue: 2140000 },
  { month: 'Sep', Revenue: 2020000 },
  { month: 'Oct', Revenue: 2490000 },
  { month: 'Nov', Revenue: 2680000 },
  { month: 'Dec', Revenue: 2940000 },
];

export function AdminDashboard() {
  const navigate = useNavigate();
  const { distributors, registrations, purchaseOrders, payments, auditLogs } = useAppStore();

  const pendingRegs = registrations.filter((r) => ['Pending Verification', 'Under Review'].includes(r.status));
  const pendingPOs = purchaseOrders.filter((p) => ['Submitted', 'Under Review'].includes(p.status));
  const approvedRevenue = payments
    .filter((p) => p.accountsStatus === 'Approved')
    .reduce((s, p) => s + p.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Super Admin Command Center"
        subtitle="Enterprise governance across state pricing, distributor onboarding, purchase orders, and C&F logistics."
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate('/admin/pricing')}>
              <IndianRupee className="w-4 h-4" /> Manage Daily Prices
            </Button>
            <Button variant="accent" onClick={() => navigate('/admin/registrations')}>
              <UserCheck className="w-4 h-4" /> Review Onboarding ({pendingRegs.length})
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Verified Collections"
          value={formatINR(approvedRevenue)}
          subtitle={`${payments.length} payment records`}
          icon={CreditCard}
        />
        <MetricCard
          title="Active Distributors"
          value={distributors.length}
          subtitle={`${pendingRegs.length} registrations pending`}
          icon={Users}
          accent
        />
        <MetricCard
          title="Total Purchase Orders"
          value={purchaseOrders.length}
          subtitle={`${pendingPOs.length} awaiting admin approval`}
          icon={ShoppingCart}
        />
        <MetricCard
          title="Total Order Volume"
          value={`${purchaseOrders.reduce((s, p) => s + p.quantity, 0).toLocaleString('en-IN')} cyl`}
          subtitle="Filled & empty cylinder orders"
          icon={Activity}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-8 p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-4">
            Monthly Platform Settlement Volume (INR)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip formatter={(v) => formatINR(v)} />
                <Area type="monotone" dataKey="Revenue" stroke="#101D30" fill="#101D30" fillOpacity={0.12} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-4 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-navy-900 font-heading">Recent Audit Trail</h3>
            <button
              type="button"
              onClick={() => navigate('/admin/audit-logs')}
              className="text-xs font-semibold text-industrial-orange hover:underline"
            >
              All Logs
            </button>
          </div>
          <div className="space-y-3">
            {auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="p-2.5 rounded border border-surface-border bg-slate-50/70 text-xs">
                <p className="font-semibold text-navy-900">{log.module}</p>
                <p className="text-ink-secondary mt-0.5">{log.action}</p>
                <p className="text-[10px] text-slate-400 mt-1">{log.actor} • {formatDateTime(log.timestamp)}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function AdminRegistrationsPage() {
  const { registrations, reviewRegistration } = useAppStore();
  const toast = useToast();
  const [inspectReg, setInspectReg] = useState(null);
  const [remarks, setRemarks] = useState('');

  const handleDecision = (decision) => {
    const res = reviewRegistration(inspectReg.referenceId, decision, remarks);
    if (decision === 'Approved') {
      toast.success(
        `Distributor Approved: ${res.distributorId}`,
        `${inspectReg.businessName} onboarded and issued unique Distributor ID.`
      );
    } else {
      toast.info(`Application ${decision}`, `${inspectReg.referenceId} updated.`);
    }
    setInspectReg(null);
    setRemarks('');
  };

  const columns = useMemo(
    () => [
      { accessorKey: 'referenceId', header: 'Ref ID', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
      { accessorKey: 'businessName', header: 'Business Name', cell: (i) => <span className="font-semibold">{i.getValue()}</span> },
      { accessorKey: 'ownerName', header: 'Applicant' },
      {
        id: 'loc',
        header: 'Territory',
        cell: ({ row }) => `${row.original.city}, ${row.original.state}`,
      },
      { accessorKey: 'distributorId', header: 'Issued ID', cell: (i) => <span className="font-mono text-xs">{i.getValue() || '—'}</span> },
      { accessorKey: 'status', header: 'Status', cell: (i) => <StatusBadge status={i.getValue()} /> },
      {
        id: 'act',
        header: 'Review',
        cell: ({ row }) => (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setInspectReg(row.original);
              setRemarks(row.original.remarks || '');
            }}
          >
            <Eye className="w-3.5 h-3.5" /> Inspect
          </Button>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Distributor Registration Approvals"
        subtitle="Verify business KYC, PESO storage licenses, and issue unique DIST-XX-2026-XXXX IDs."
      />
      <Card className="p-5">
        <DataTable data={registrations} columns={columns} searchPlaceholder="Search ref ID, business, or state..." />
      </Card>

      <Modal
        open={Boolean(inspectReg)}
        onClose={() => setInspectReg(null)}
        title={`KYC Review — ${inspectReg?.referenceId}`}
        subtitle={inspectReg?.businessName}
        size="md"
        footer={
          inspectReg && !['Approved', 'Rejected'].includes(inspectReg.status) ? (
            <>
              <Button variant="secondary" onClick={() => handleDecision('Under Review')}>
                Mark Under Review
              </Button>
              <Button variant="danger" onClick={() => handleDecision('Rejected')}>
                <XCircle className="w-4 h-4" /> Reject
              </Button>
              <Button variant="success" onClick={() => handleDecision('Approved')}>
                <CheckCircle2 className="w-4 h-4" /> Approve &amp; Issue ID
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={() => setInspectReg(null)}>Close</Button>
          )
        }
      >
        {inspectReg && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded bg-slate-50 border border-surface-border">
              <div><span className="text-ink-secondary block">Applicant</span><strong>{inspectReg.ownerName}</strong></div>
              <div><span className="text-ink-secondary block">Email / Phone</span><span>{inspectReg.email} • {inspectReg.phone}</span></div>
              <div><span className="text-ink-secondary block">GSTIN</span><span className="font-mono">{inspectReg.gstin}</span></div>
              <div><span className="text-ink-secondary block">PESO License</span><span className="font-mono">{inspectReg.pesoLicense}</span></div>
              <div className="col-span-2"><span className="text-ink-secondary block">Address</span><span>{inspectReg.address}</span></div>
            </div>

            <div>
              <p className="font-semibold text-navy-900 mb-1.5">Submitted Documents</p>
              <div className="space-y-1.5">
                {inspectReg.documents.map((doc, i) => (
                  <div key={i} className="flex justify-between p-2 rounded border border-surface-border">
                    <span>{doc.name}</span>
                    <span className="text-ink-secondary">{doc.size}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="font-semibold block mb-1">Compliance Remarks</label>
              <textarea
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function AdminDistributorsPage() {
  const { distributors } = useAppStore();
  return (
    <div className="space-y-6">
      <PageHeader title="Authorized Distributors" subtitle="Active distributor accounts, territory assignments, and cylinder stock holdings." />
      <Card className="p-5">
        <DataTable
          data={distributors}
          columns={[
            { accessorKey: 'id', header: 'Distributor ID', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
            { accessorKey: 'businessName', header: 'Business Name', cell: (i) => <span className="font-semibold">{i.getValue()}</span> },
            { accessorKey: 'ownerName', header: 'Primary Contact' },
            { accessorKey: 'state', header: 'State' },
            { accessorKey: 'assignedCnfId', header: 'C&F Hub', cell: (i) => <span className="font-mono text-xs">{i.getValue()}</span> },
            {
              id: 'stock',
              header: 'Filled / Empty Stock',
              cell: ({ row }) => {
                const f = Object.values(row.original.filledStock).reduce((a, b) => a + b, 0);
                const e = Object.values(row.original.emptyStock).reduce((a, b) => a + b, 0);
                return <span className="tabular-nums text-xs">{f} filled / {e} empty</span>;
              },
            },
            { accessorKey: 'status', header: 'Status', cell: (i) => <StatusBadge status={i.getValue()} /> },
          ]}
          exportFilename="authorized-distributors.csv"
        />
      </Card>
    </div>
  );
}

export function AdminDiscountsPage() {
  const { distributors, discounts, upsertDiscount } = useAppStore();
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    distributorId: distributors[0]?.id || '',
    category: 'Domestic',
    mode: 'fixed',
    value: 300,
  });

  const handleSave = (e) => {
    e.preventDefault();
    if (form.mode === 'percentage' && (form.value < 0 || form.value > 50)) {
      toast.error('Invalid Percentage', 'Percentage discount must be between 0% and 50%.');
      return;
    }
    upsertDiscount(form);
    toast.success('Distributor Discount Saved', 'Applied to future purchase orders immediately.');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Distributor Discount Control"
        subtitle="Configure fixed rupee or percentage discounts per distributor and LPG category."
        actions={
          <Button variant="accent" onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4" /> Set Distributor Discount
          </Button>
        }
      />

      <Card className="p-5">
        <DataTable
          data={discounts}
          columns={[
            { accessorKey: 'id', header: 'Rule ID', cell: (i) => <span className="font-mono text-xs">{i.getValue()}</span> },
            { accessorKey: 'distributorName', header: 'Distributor', cell: (i) => <span className="font-semibold">{i.getValue()}</span> },
            { accessorKey: 'category', header: 'Category' },
            { accessorKey: 'mode', header: 'Mode', cell: (i) => <span className="capitalize">{i.getValue()}</span> },
            {
              id: 'val',
              header: 'Approved Discount',
              cell: ({ row }) => (
                <span className="font-bold text-status-success tabular-nums">
                  {row.original.mode === 'percentage' ? `${row.original.value}%` : formatINR(row.original.value)}
                </span>
              ),
            },
            { accessorKey: 'authorizedBy', header: 'Authorized By' },
            { accessorKey: 'updatedAt', header: 'Updated' },
          ]}
        />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Configure Distributor Discount"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="discount-form" variant="accent">Save Rule</Button>
          </>
        }
      >
        <form id="discount-form" onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold block mb-1">Distributor</label>
            <select
              value={form.distributorId}
              onChange={(e) => setForm({ ...form, distributorId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
            >
              {distributors.map((d) => (
                <option key={d.id} value={d.id}>{d.businessName} ({d.id})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
              >
                <option value="Domestic">Domestic</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Discount Type</label>
              <select
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
              >
                <option value="fixed">Fixed Amount (INR)</option>
                <option value="percentage">Percentage (%)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">
              {form.mode === 'percentage' ? 'Discount Percentage (max 50%)' : 'Discount Amount (INR/cyl)'}
            </label>
            <input
              type="number"
              required
              min="0"
              value={form.value}
              onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md tabular-nums"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function AdminStatesPage() {
  const { states, addState, toggleStateStatus } = useAppStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ code: '', name: '', zone: 'East', districts: '' });

  const handleAdd = (e) => {
    e.preventDefault();
    addState(form);
    toast.success(`State Added: ${form.name}`);
    setOpen(false);
    setForm({ code: '', name: '', zone: 'East', districts: '' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="State & Union Territory Management"
        subtitle="Enable or configure operational states, bottling plants, and regional C&F coverage."
        actions={
          <Button variant="accent" onClick={() => setOpen(true)}>
            <MapPin className="w-4 h-4" /> Add State / UT
          </Button>
        }
      />
      <Card className="p-5">
        <DataTable
          data={states}
          columns={[
            { accessorKey: 'code', header: 'Code', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
            { accessorKey: 'name', header: 'State / UT', cell: (i) => <span className="font-semibold">{i.getValue()}</span> },
            { accessorKey: 'zone', header: 'Zone' },
            { accessorKey: 'bottlingPlants', header: 'Bottling Plants' },
            { accessorKey: 'cnfCount', header: 'C&F Depots' },
            {
              accessorKey: 'active',
              header: 'Status',
              cell: (i) => <StatusBadge status={i.getValue() ? 'Active' : 'Suspended'} />,
            },
            {
              id: 'act',
              header: 'Toggle',
              cell: ({ row }) => (
                <Button variant="secondary" size="sm" onClick={() => toggleStateStatus(row.original.code)}>
                  {row.original.active ? 'Disable' : 'Activate'}
                </Button>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add Operational State / UT"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" form="add-state-form" variant="accent">Add State</Button>
          </>
        }
      >
        <form id="add-state-form" onSubmit={handleAdd} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1">State Code</label>
              <input
                required
                maxLength={3}
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="AS"
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md uppercase"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Zone</label>
              <select
                value={form.zone}
                onChange={(e) => setForm({ ...form, zone: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
              >
                <option>East</option>
                <option>West</option>
                <option>North</option>
                <option>South</option>
                <option>Central</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">State Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Assam"
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
            />
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Key Districts (comma separated)</label>
            <input
              value={form.districts}
              onChange={(e) => setForm({ ...form, districts: e.target.value })}
              placeholder="Kamrup, Dibrugarh, Jorhat"
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function AdminProductsPage() {
  const { products, addProduct } = useAppStore();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    sku: 'LPG-COM-35',
    name: 'Commercial Manifold Cylinder — 35 kg',
    category: 'Commercial',
    capacity: '35 kg',
    tareWeightKg: 31.5,
    valveType: 'Industrial LOT/VOT',
    baseEmptyPrice: 3600,
    gstPercent: 18,
    description: 'High-flow 35 kg commercial cylinder.',
  });

  const handleAdd = (e) => {
    e.preventDefault();
    addProduct(form);
    toast.success('LPG Product Added', form.name);
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="LPG Product Catalog"
        subtitle="Manage domestic, commercial, and industrial cylinder grades, tare weights, and valve standards."
        actions={
          <Button variant="accent" onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4" /> Add Cylinder SKU
          </Button>
        }
      />
      <Card className="p-5">
        <DataTable
          data={products}
          columns={[
            { accessorKey: 'sku', header: 'SKU', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
            { accessorKey: 'name', header: 'Product Name', cell: (i) => <span className="font-semibold">{i.getValue()}</span> },
            { accessorKey: 'category', header: 'Category' },
            { accessorKey: 'capacity', header: 'Capacity' },
            { accessorKey: 'tareWeightKg', header: 'Tare (kg)' },
            { accessorKey: 'baseEmptyPrice', header: 'Base Empty Shell', cell: (i) => formatINR(i.getValue()) },
            { accessorKey: 'gstPercent', header: 'Demo GST %', cell: (i) => `${i.getValue()}%` },
          ]}
        />
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Add LPG Cylinder Product"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" form="add-prod-form" variant="accent">Save Product</Button>
          </>
        }
      >
        <form id="add-prod-form" onSubmit={handleAdd} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1">SKU</label>
              <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="w-full px-3 py-2 text-sm border border-surface-border rounded-md" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Capacity</label>
              <input value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="w-full px-3 py-2 text-sm border border-surface-border rounded-md" />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Product Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 text-sm border border-surface-border rounded-md" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white">
                <option value="Domestic">Domestic</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Base Empty Price</label>
              <input type="number" value={form.baseEmptyPrice} onChange={(e) => setForm({ ...form, baseEmptyPrice: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-surface-border rounded-md" />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Demo GST %</label>
              <input type="number" value={form.gstPercent} onChange={(e) => setForm({ ...form, gstPercent: Number(e.target.value) })} className="w-full px-3 py-2 text-sm border border-surface-border rounded-md" />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function AdminCnfAndWarehousesPage({ mode = 'cnf' }) {
  const { cnfAgents } = useAppStore();
  return (
    <div className="space-y-6">
      <PageHeader
        title={mode === 'warehouses' ? 'Warehouse & Depot Inventory' : 'C&F Agent Management'}
        subtitle="Regional Carrying & Forwarding hubs, cylinder stock capacities, and fleet availability."
      />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {cnfAgents.map((c) => {
          const filled = Object.values(c.filledInventory).reduce((a, b) => a + b, 0);
          const empty = Object.values(c.emptyInventory).reduce((a, b) => a + b, 0);
          return (
            <Card key={c.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-industrial-orange">{c.id}</span>
                <span className="text-xs text-ink-secondary">{c.state}</span>
              </div>
              <div>
                <h3 className="font-heading font-bold text-navy-900">{c.name}</h3>
                <p className="text-xs text-ink-secondary">{c.warehouseName}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
                  <span className="text-ink-secondary block">Filled Cylinders</span>
                  <strong className="text-sm text-navy-900 tabular-nums">{filled.toLocaleString('en-IN')}</strong>
                </div>
                <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
                  <span className="text-ink-secondary block">Empty Shells</span>
                  <strong className="text-sm text-navy-900 tabular-nums">{empty.toLocaleString('en-IN')}</strong>
                </div>
              </div>
              <p className="text-xs text-ink-secondary">
                Depot Head: {c.manager} • Fleet: {c.vehicles.length} vehicles
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function AdminDealersPage() {
  const { dealers } = useAppStore();
  return (
    <div className="space-y-6">
      <PageHeader title="Authorized Dealer Network" subtitle="Last-mile dealers linked to regional C&F depots." />
      <Card className="p-5">
        <DataTable
          data={dealers}
          columns={[
            { accessorKey: 'id', header: 'Dealer ID', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
            { accessorKey: 'name', header: 'Agency Name', cell: (i) => <span className="font-semibold">{i.getValue()}</span> },
            { accessorKey: 'proprietor', header: 'Proprietor' },
            { accessorKey: 'city', header: 'City' },
            { accessorKey: 'state', header: 'State' },
            { accessorKey: 'cnfId', header: 'C&F Depot', cell: (i) => <span className="font-mono text-xs">{i.getValue()}</span> },
            { accessorKey: 'domesticStock', header: 'Domestic' },
            { accessorKey: 'commercialStock', header: 'Commercial' },
            { accessorKey: 'emptyStock', header: 'Empty' },
          ]}
        />
      </Card>
    </div>
  );
}

export function AdminRolesPage() {
  const roles = [
    { role: 'Super Admin', access: 'Full platform governance, daily pricing, discounts, onboarding approvals, audit logs' },
    { role: 'Distributor', access: 'State pricing, filled & empty PO creation, payments, invoices, shipment tracking' },
    { role: 'C&F Agent', access: 'Assigned POs, warehouse inventory, dealer allocation, vehicle dispatch & challans' },
    { role: 'Dealer', access: 'Assigned deliveries, incoming shipments, POD confirmation, domestic/commercial/empty stock' },
    { role: 'Accounts Dept.', access: 'Payment verification, rejections with reason, reconciliation, automated invoice issuance' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="User Roles & Permission Matrix" subtitle="Role-based access controls enforced across all 5 ERP portals." />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roles.map((r) => (
          <Card key={r.role} className="p-5 flex items-start gap-3">
            <Shield className="w-5 h-5 text-industrial-orange shrink-0 mt-0.5" />
            <div>
              <h3 className="font-heading font-bold text-navy-900">{r.role}</h3>
              <p className="text-xs text-ink-secondary mt-1 leading-relaxed">{r.access}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function AdminAuditLogsPage() {
  const { auditLogs } = useAppStore();
  return (
    <div className="space-y-6">
      <PageHeader title="System Audit Logs" subtitle="Immutable trail of pricing updates, PO approvals, payment verifications, and dispatches." />
      <Card className="p-5">
        <DataTable
          data={auditLogs}
          columns={[
            { accessorKey: 'id', header: 'Log ID', cell: (i) => <span className="font-mono text-xs">{i.getValue()}</span> },
            { accessorKey: 'timestamp', header: 'Timestamp', cell: (i) => <span className="text-xs">{formatDateTime(i.getValue())}</span> },
            { accessorKey: 'actor', header: 'Actor' },
            { accessorKey: 'module', header: 'Module', cell: (i) => <span className="font-semibold">{i.getValue()}</span> },
            { accessorKey: 'action', header: 'Action Detail' },
          ]}
          exportFilename="system-audit-logs.csv"
        />
      </Card>
    </div>
  );
}

export function AdminNotificationsPage() {
  const { sendNotification, notifications } = useAppStore();
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [role, setRole] = useState('all');

  const handleBroadcast = (e) => {
    e.preventDefault();
    sendNotification({ title, message, role });
    toast.success('Broadcast Published', `Notification sent to ${role === 'all' ? 'all ERP roles' : role}.`);
    setTitle('');
    setMessage('');
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Notification Management" subtitle="Broadcast price alerts, compliance notices, and operational announcements." />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Bell className="w-4 h-4 text-industrial-orange" /> Broadcast Announcement
          </h3>
          <form onSubmit={handleBroadcast} className="space-y-3.5">
            <div>
              <label className="text-xs font-semibold block mb-1">Target Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
              >
                <option value="all">All Roles</option>
                <option value={ROLES.DISTRIBUTOR}>Distributors Only</option>
                <option value={ROLES.CNF_AGENT}>C&amp;F Agents Only</option>
                <option value={ROLES.DEALER}>Dealers Only</option>
                <option value={ROLES.ACCOUNTS}>Accounts Dept. Only</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Headline</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Monthly Maintenance Window"
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Message</label>
              <textarea
                required
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
              />
            </div>
            <Button type="submit" variant="accent">
              <Send className="w-4 h-4" /> Send Broadcast
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-7 p-5 space-y-2.5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-2">Published Notices</h3>
          {notifications.slice(0, 6).map((n) => (
            <div key={n.id} className="p-3 rounded border border-surface-border bg-slate-50/70 text-xs">
              <div className="flex justify-between">
                <strong className="text-navy-900">{n.title}</strong>
                <span className="uppercase text-[10px] text-ink-secondary">{n.role}</span>
              </div>
              <p className="text-ink-secondary mt-1">{n.message}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const { taxConfig, updateTaxConfig, resetDemoData } = useAppStore();
  const toast = useToast();
  const [form, setForm] = useState(taxConfig);

  useEffect(() => {
    setForm(taxConfig);
  }, [taxConfig]);

  const handleSave = (e) => {
    e.preventDefault();
    updateTaxConfig({
      domesticGstPercent: Number(form.domesticGstPercent),
      commercialGstPercent: Number(form.commercialGstPercent),
      emptyCylinderGstPercent: Number(form.emptyCylinderGstPercent),
      handlingChargePerCylinder: Number(form.handlingChargePerCylinder),
    });
    toast.success('System Tax & Handling Settings Updated');
  };

  return (
    <div className="space-y-6">
      <PageHeader title="System Configuration" subtitle="Configure illustrative invoice tax percentages, bottling handling charges, and demo state." />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-4">Configurable Tax &amp; Charges (Demo)</h3>
          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Domestic LPG GST %</label>
                <input
                  type="number"
                  value={form.domesticGstPercent}
                  onChange={(e) => setForm({ ...form, domesticGstPercent: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Commercial LPG GST %</label>
                <input
                  type="number"
                  value={form.commercialGstPercent}
                  onChange={(e) => setForm({ ...form, commercialGstPercent: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Empty Cylinder GST %</label>
                <input
                  type="number"
                  value={form.emptyCylinderGstPercent}
                  onChange={(e) => setForm({ ...form, emptyCylinderGstPercent: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                />
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Handling Charge / Cyl (INR)</label>
                <input
                  type="number"
                  value={form.handlingChargePerCylinder}
                  onChange={(e) => setForm({ ...form, handlingChargePerCylinder: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                />
              </div>
            </div>
            <Button type="submit" variant="accent">Save Configuration</Button>
          </form>
        </Card>

        <Card className="p-6 space-y-4">
          <h3 className="text-sm font-bold text-navy-900 font-heading">Demonstration Data Controls</h3>
          <p className="text-xs text-ink-secondary leading-relaxed">
            Reset all local Zustand state (registrations, purchase orders, daily pricing edits, payments, and generated invoices) back to the original seeded dataset.
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              resetDemoData();
              toast.success('Demo Workspace Reset', 'Seeded data restored.');
            }}
          >
            Restore Default Seed Data
          </Button>
        </Card>
      </div>
    </div>
  );
}

