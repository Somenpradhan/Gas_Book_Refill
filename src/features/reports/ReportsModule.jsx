import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '../../store/useAppStore';
import { formatINR } from '../../utils/formatters';
import { DataTable } from '../../components/tables/DataTable';
import { Card, MetricCard, PageHeader, StatusBadge } from '../../components/ui/Primitives';
import { BarChart3, Cylinder, IndianRupee, ShoppingCart } from 'lucide-react';

const REPORT_TABS = [
  'State-wise Sales',
  'Distributor Orders',
  'Pending Payments',
  'Empty Cylinder Stock',
];

const PIE_COLORS = ['#101D30', '#F97316', '#16865C', '#2563EB'];

export function ReportsModule() {
  const { purchaseOrders, distributors, cnfAgents, payments } = useAppStore();
  const [activeTab, setActiveTab] = useState('State-wise Sales');
  const [stateFilter, setStateFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const filteredPOs = useMemo(
    () =>
      purchaseOrders.filter(
        (p) =>
          (stateFilter === 'All' || p.state === stateFilter) &&
          (categoryFilter === 'All' || p.category === categoryFilter)
      ),
    [purchaseOrders, stateFilter, categoryFilter]
  );

  const stateSalesData = useMemo(() => {
    const map = {};
    filteredPOs.forEach((p) => {
      if (!map[p.state]) {
        map[p.state] = { state: p.state, Orders: 0, Cylinders: 0, Revenue: 0 };
      }
      map[p.state].Orders += 1;
      map[p.state].Cylinders += p.quantity;
      map[p.state].Revenue += p.totalAmount;
    });
    return Object.values(map);
  }, [filteredPOs]);

  const categorySplitData = useMemo(() => {
    const map = {};
    filteredPOs.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + p.totalAmount;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredPOs]);

  const distributorReport = useMemo(() => {
    return distributors.map((d) => {
      const orders = filteredPOs.filter((p) => p.distributorId === d.id);
      return {
        id: d.id,
        businessName: d.businessName,
        state: d.state,
        orderCount: orders.length,
        totalCylinders: orders.reduce((s, o) => s + o.quantity, 0),
        totalValue: orders.reduce((s, o) => s + o.totalAmount, 0),
      };
    });
  }, [distributors, filteredPOs]);

  const pendingPayReport = useMemo(() => {
    return filteredPOs.filter(
      (p) =>
        !['Cancelled', 'Rejected', 'Draft', 'Completed'].includes(p.status) &&
        (['Approved', 'Awaiting Payment', 'Payment Under Verification'].includes(p.status) ||
          p.paymentStatus !== 'Approved')
    );
  }, [filteredPOs]);

  const emptyStockReport = useMemo(() => {
    return [
      ...distributors.map((d) => ({
        entityId: d.id,
        entityName: d.businessName,
        role: 'Distributor',
        state: d.state,
        qty14: d.emptyStock['14.2 kg'] || 0,
        qty19: d.emptyStock['19 kg'] || 0,
        totalEmpty: Object.values(d.emptyStock).reduce((a, b) => a + b, 0),
      })),
      ...cnfAgents.map((c) => ({
        entityId: c.id,
        entityName: c.name,
        role: 'C&F Depot',
        state: c.state,
        qty14: c.emptyInventory['14.2 kg'] || 0,
        qty19: c.emptyInventory['19 kg'] || 0,
        totalEmpty: Object.values(c.emptyInventory).reduce((a, b) => a + b, 0),
      })),
    ];
  }, [distributors, cnfAgents]);

  const totalRevenue = filteredPOs.reduce((s, p) => s + p.totalAmount, 0);
  const totalCylinders = filteredPOs.reduce((s, p) => s + p.quantity, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enterprise Reports & Analytics"
        subtitle="Operational insights across state-wise LPG sales, distributor volume, pending receivables, and empty cylinder stocks."
      />

      {/* Filters */}
      <Card className="p-4 flex flex-wrap items-end gap-4">
        <div>
          <label className="text-xs font-semibold text-ink-secondary block mb-1">State Filter</label>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="text-sm border border-surface-border rounded-md px-3 py-1.5 bg-white"
          >
            <option value="All">All States</option>
            {[...new Set(purchaseOrders.map((p) => p.state))].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-secondary block mb-1">Category Filter</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-sm border border-surface-border rounded-md px-3 py-1.5 bg-white"
          >
            <option value="All">All Categories</option>
            <option value="Domestic">Domestic</option>
            <option value="Commercial">Commercial</option>
            <option value="Empty">Empty</option>
          </select>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Filtered Order Value" value={formatINR(totalRevenue)} icon={IndianRupee} />
        <MetricCard title="Total Orders" value={filteredPOs.length} icon={ShoppingCart} />
        <MetricCard title="Total Cylinder Volume" value={`${totalCylinders.toLocaleString('en-IN')} cyl`} icon={Cylinder} accent />
        <MetricCard title="Payments Logged" value={payments.length} icon={BarChart3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-4">State-Wise Order Revenue (INR)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stateSalesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="state" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip formatter={(v) => formatINR(v)} />
                <Bar dataKey="Revenue" fill="#101D30" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-4">Domestic vs Commercial Mix</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categorySplitData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={68}>
                  {categorySplitData.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatINR(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Report Tables */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {REPORT_TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveTab(t)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${
                activeTab === t
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-ink-secondary border-surface-border hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {activeTab === 'State-wise Sales' && (
          <DataTable
            data={stateSalesData}
            columns={[
              { accessorKey: 'state', header: 'State', cell: (i) => <span className="font-semibold">{i.getValue()}</span> },
              { accessorKey: 'Orders', header: 'Order Count', cell: (i) => <span className="tabular-nums">{i.getValue()}</span> },
              { accessorKey: 'Cylinders', header: 'Cylinders Sold', cell: (i) => <span className="tabular-nums">{i.getValue()}</span> },
              { accessorKey: 'Revenue', header: 'Gross Value', cell: (i) => <span className="font-bold tabular-nums">{formatINR(i.getValue())}</span> },
            ]}
            exportFilename="state-wise-sales-report.csv"
          />
        )}

        {activeTab === 'Distributor Orders' && (
          <DataTable
            data={distributorReport}
            columns={[
              { accessorKey: 'id', header: 'Distributor ID', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
              { accessorKey: 'businessName', header: 'Distributor' },
              { accessorKey: 'state', header: 'State' },
              { accessorKey: 'orderCount', header: 'Orders', cell: (i) => <span className="tabular-nums">{i.getValue()}</span> },
              { accessorKey: 'totalCylinders', header: 'Cylinders', cell: (i) => <span className="tabular-nums">{i.getValue()}</span> },
              { accessorKey: 'totalValue', header: 'Total Spend', cell: (i) => <span className="font-bold tabular-nums">{formatINR(i.getValue())}</span> },
            ]}
            exportFilename="distributor-order-report.csv"
          />
        )}

        {activeTab === 'Pending Payments' && (
          <DataTable
            data={pendingPayReport}
            columns={[
              { accessorKey: 'id', header: 'PO Ref', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
              { accessorKey: 'distributorName', header: 'Distributor' },
              { accessorKey: 'state', header: 'State' },
              { accessorKey: 'totalAmount', header: 'Amount', cell: (i) => <span className="font-bold tabular-nums">{formatINR(i.getValue())}</span> },
              { accessorKey: 'paymentStatus', header: 'Payment Status', cell: (i) => <StatusBadge status={i.getValue()} /> },
              { accessorKey: 'status', header: 'Order Status', cell: (i) => <StatusBadge status={i.getValue()} /> },
            ]}
            exportFilename="pending-payments-report.csv"
          />
        )}

        {activeTab === 'Empty Cylinder Stock' && (
          <DataTable
            data={emptyStockReport}
            columns={[
              { accessorKey: 'entityId', header: 'Entity ID', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
              { accessorKey: 'entityName', header: 'Organization' },
              { accessorKey: 'role', header: 'Node Type' },
              { accessorKey: 'state', header: 'State' },
              { accessorKey: 'qty14', header: '14.2 kg Empty', cell: (i) => <span className="tabular-nums">{i.getValue()}</span> },
              { accessorKey: 'qty19', header: '19 kg Empty', cell: (i) => <span className="tabular-nums">{i.getValue()}</span> },
              { accessorKey: 'totalEmpty', header: 'Total Empty Shells', cell: (i) => <span className="font-bold tabular-nums">{i.getValue()}</span> },
            ]}
            exportFilename="empty-cylinder-stock-report.csv"
          />
        )}
      </Card>
    </div>
  );
}

