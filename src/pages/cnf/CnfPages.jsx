import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Package,
  RefreshCw,
  Store,
  Truck,
  Warehouse,
} from 'lucide-react';
import { documentService } from '../../services/documentService';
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
import { formatDate, formatINR } from '../../utils/formatters';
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

function useActiveCnf() {
  const { currentUser, cnfAgents } = useAppStore();
  return useMemo(
    () => cnfAgents.find((c) => c.id === currentUser?.entityId) || cnfAgents[0],
    [cnfAgents, currentUser]
  );
}

export function CnfDashboard() {
  const cnf = useActiveCnf();
  const { purchaseOrders, stockTransfers, dealers, dispatchPurchaseOrder } = useAppStore();
  const toast = useToast();

  const [dispatchPO, setDispatchPO] = useState(null);
  const [dealerId, setDealerId] = useState('');
  const [vehicleNo, setVehicleNo] = useState('');
  const [driverName, setDriverName] = useState('');
  const [dispatchNow, setDispatchNow] = useState(true);

  const myOrders = useMemo(
    () => purchaseOrders.filter((p) => p.assignedCnfId === cnf?.id),
    [purchaseOrders, cnf]
  );

  const myDealers = useMemo(
    () => dealers.filter((d) => d.cnfId === cnf?.id),
    [dealers, cnf]
  );

  const totalFilled = Object.values(cnf?.filledInventory || {}).reduce((a, b) => a + b, 0);
  const totalEmpty = Object.values(cnf?.emptyInventory || {}).reduce((a, b) => a + b, 0);

  const inventoryChartData = Object.keys(cnf?.filledInventory || {}).map((cap) => ({
    capacity: cap,
    Filled: cnf.filledInventory[cap] || 0,
    Empty: cnf.emptyInventory[cap] || 0,
  }));

  const openDispatch = (po) => {
    const defaultVeh = cnf?.vehicles?.[0];
    setDispatchPO(po);
    setDealerId(po.assignedDealerId || myDealers[0]?.id || '');
    setVehicleNo(po.vehicleNumber || defaultVeh?.regNo || 'OD-02-BZ-4419');
    setDriverName(po.driverName || defaultVeh?.driver || 'Pradeep Behera');
    setDispatchNow(true);
  };

  const handleDispatchSubmit = (e) => {
    e.preventDefault();
    dispatchPurchaseOrder(dispatchPO.id, {
      dealerId,
      vehicleNumber: vehicleNo,
      driverName,
      dispatchNow,
    });
    toast.success(
      dispatchNow ? `Dispatched ${dispatchPO.id}` : `Marked Ready for Dispatch: ${dispatchPO.id}`,
      `Assigned vehicle ${vehicleNo} & generated Delivery Challan.`
    );
    setDispatchPO(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`C&F Operations — ${cnf?.name}`}
        subtitle={`${cnf?.warehouseName} • ${cnf?.city}, ${cnf?.state}`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Assigned Orders"
          value={myOrders.length}
          subtitle={`${myOrders.filter((o) => o.status === 'Assigned to C&F').length} awaiting dispatch`}
          icon={ClipboardList}
          accent
        />
        <MetricCard
          title="Filled Warehouse Stock"
          value={`${totalFilled.toLocaleString('en-IN')} cyl`}
          subtitle={`Incoming: +${cnf?.incomingStock} cyl`}
          icon={Package}
        />
        <MetricCard
          title="Empty Shell Stock"
          value={`${totalEmpty.toLocaleString('en-IN')} cyl`}
          subtitle={`Outgoing: ${cnf?.outgoingStock} cyl`}
          icon={Warehouse}
        />
        <MetricCard
          title="Assigned Fleet & Dealers"
          value={`${cnf?.vehicles?.length || 0} Trucks`}
          subtitle={`${myDealers.length} authorized dealers`}
          icon={Truck}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-4">
            Depot Inventory by Cylinder Capacity
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="capacity" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Filled" fill="#101D30" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Empty" fill="#F97316" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-3">
            Orders Ready for Warehouse Allocation / Dispatch
          </h3>
          <div className="space-y-3">
            {myOrders
              .filter((o) => ['Assigned to C&F', 'Ready for Dispatch', 'Dispatched'].includes(o.status))
              .slice(0, 4)
              .map((po) => (
                <div key={po.id} className="p-3 rounded-md border border-surface-border flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-xs text-navy-900">{po.id}</span>
                      <StatusBadge status={po.status} />
                    </div>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      {po.quantity} × {po.capacity} • {po.distributorName}
                    </p>
                  </div>
                  {['Assigned to C&F', 'Ready for Dispatch'].includes(po.status) && (
                    <Button variant="accent" size="sm" onClick={() => openDispatch(po)}>
                      Dispatch
                    </Button>
                  )}
                </div>
              ))}
          </div>
        </Card>
      </div>

      {/* Recent Stock Transfers */}
      <Card className="p-5">
        <h3 className="text-sm font-bold text-navy-900 font-heading mb-3">Recent Delivery Challans &amp; Transfers</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-surface-border text-ink-secondary uppercase">
                <th className="py-2.5 pr-4">Transfer ID</th>
                <th className="py-2.5 pr-4">Challan</th>
                <th className="py-2.5 pr-4">Destination</th>
                <th className="py-2.5 pr-4">Lot</th>
                <th className="py-2.5 pr-4 text-right">Qty</th>
                <th className="py-2.5 pr-4">Vehicle</th>
                <th className="py-2.5 pr-4 text-right">Status</th>
                <th className="py-2.5 text-right">Documents</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stockTransfers.map((tr) => (
                <tr key={tr.id}>
                  <td className="py-2.5 pr-4 font-mono font-semibold">{tr.id}</td>
                  <td className="py-2.5 pr-4 font-mono">{tr.challan}</td>
                  <td className="py-2.5 pr-4">{tr.to}</td>
                  <td className="py-2.5 pr-4">{tr.category}</td>
                  <td className="py-2.5 pr-4 text-right tabular-nums font-semibold">{tr.quantity}</td>
                  <td className="py-2.5 pr-4 font-mono">{tr.vehicle}</td>
                  <td className="py-2.5 pr-4 text-right">
                    <StatusBadge status={tr.status} />
                  </td>
                  <td className="py-2.5 text-right">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        documentService.downloadPdf(
                          'operational',
                          {
                            title: 'Delivery Challan & Loading Sheet',
                            docNumber: tr.challan,
                            date: tr.date,
                            plantName: tr.from,
                            location: tr.to,
                            employeeName: cnf?.manager || 'C&F Depot Officer',
                            fields: {
                              'Transfer Reference': tr.id,
                              'Challan Number': tr.challan,
                              'Destination Party': tr.to,
                              'Cylinder Grade': tr.category,
                              'Loaded Quantity': `${tr.quantity} Nos`,
                              'Vehicle Number': tr.vehicle,
                              Status: tr.status,
                            },
                            notes: 'Issued by C&F / Dispatch Warehouse for road transit handover.',
                          },
                          tr.challan
                        )
                      }
                    >
                      <Download className="w-3.5 h-3.5" /> Challan PDF
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Dispatch Modal */}
      <Modal
        open={Boolean(dispatchPO)}
        onClose={() => setDispatchPO(null)}
        title={`Dispatch & Dealer Allocation — ${dispatchPO?.id}`}
        subtitle={`${dispatchPO?.quantity} × ${dispatchPO?.capacity} • ${dispatchPO?.distributorName}`}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDispatchPO(null)}>
              Cancel
            </Button>
            <Button type="submit" form="cnf-dispatch-form" variant="accent">
              Generate Challan &amp; Confirm
            </Button>
          </>
        }
      >
        <form id="cnf-dispatch-form" onSubmit={handleDispatchSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold block mb-1">Allocate Receiving Dealer</label>
            <select
              value={dealerId}
              onChange={(e) => setDealerId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
            >
              {dealers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} ({d.city})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1">Transport Vehicle No.</label>
              <input
                required
                value={vehicleNo}
                onChange={(e) => setVehicleNo(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Driver Name</label>
              <input
                required
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-ink-primary">
            <input
              type="checkbox"
              checked={dispatchNow}
              onChange={(e) => setDispatchNow(e.target.checked)}
            />
            Dispatch immediately (sets status to &quot;Dispatched&quot;; uncheck for &quot;Ready for Dispatch&quot;)
          </label>
        </form>
      </Modal>
    </div>
  );
}

export function CnfInventoryPage() {
  const cnf = useActiveCnf();
  return (
    <div className="space-y-6">
      <PageHeader title="Warehouse Cylinder Inventory" subtitle={cnf?.warehouseName} />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.keys(cnf?.filledInventory || {}).map((cap) => (
          <Card key={cap} className="p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-industrial-orange">{cap}</p>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-secondary">Filled Ready Stock</span>
                <span className="font-bold text-navy-900 tabular-nums">{cnf.filledInventory[cap]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Empty Shells</span>
                <span className="font-semibold text-ink-primary tabular-nums">{cnf.emptyInventory[cap]}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function CnfDispatchPage() {
  const cnf = useActiveCnf();
  const { purchaseOrders, dealers, dispatchPurchaseOrder } = useAppStore();
  const toast = useToast();
  const [selectedPO, setSelectedPO] = useState(null);
  const [dealerId, setDealerId] = useState(dealers[0]?.id || '');
  const [vehicleNumber, setVehicleNumber] = useState(cnf?.vehicles?.[0]?.regNo || 'OD-02-BZ-4419');
  const [driverName, setDriverName] = useState(cnf?.vehicles?.[0]?.driver || 'Pradeep Behera');

  const dispatchable = useMemo(
    () =>
      purchaseOrders.filter(
        (p) =>
          p.assignedCnfId === cnf?.id &&
          ['Assigned to C&F', 'Ready for Dispatch', 'Dispatched', 'Completed'].includes(p.status)
      ),
    [purchaseOrders, cnf]
  );

  const columns = useMemo(
    () => [
      { accessorKey: 'id', header: 'PO Ref', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
      { accessorKey: 'distributorName', header: 'Distributor' },
      {
        id: 'lot',
        header: 'Cylinder Lot',
        cell: ({ row }) => `${row.original.quantity} × ${row.original.capacity}`,
      },
      { accessorKey: 'assignedDealerName', header: 'Allocated Dealer', cell: (i) => i.getValue() || 'Unassigned' },
      { accessorKey: 'challanNumber', header: 'Delivery Challan', cell: (i) => <span className="font-mono text-xs">{i.getValue() || '—'}</span> },
      { accessorKey: 'vehicleNumber', header: 'Vehicle', cell: (i) => <span className="font-mono text-xs">{i.getValue() || '—'}</span> },
      { accessorKey: 'status', header: 'Status', cell: (i) => <StatusBadge status={i.getValue()} /> },
      {
        id: 'act',
        header: 'Dispatch',
        cell: ({ row }) =>
          ['Assigned to C&F', 'Ready for Dispatch'].includes(row.original.status) ? (
            <Button variant="accent" size="sm" onClick={() => setSelectedPO(row.original)}>
              <Truck className="w-3.5 h-3.5" /> Assign &amp; Dispatch
            </Button>
          ) : (
            <span className="text-xs text-ink-secondary">Challan Issued</span>
          ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Dispatch Management & Delivery Challans" subtitle={`${cnf?.name} • Fleet & Loading Bays`} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cnf?.vehicles.map((v) => (
          <Card key={v.regNo} className="p-4 flex items-center justify-between">
            <div>
              <p className="font-mono font-bold text-sm text-navy-900">{v.regNo}</p>
              <p className="text-xs text-ink-secondary">{v.driver} • {v.capacity}</p>
            </div>
            <StatusBadge status={v.status} />
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <DataTable data={dispatchable} columns={columns} searchPlaceholder="Search PO, challan, or vehicle..." />
      </Card>

      <Modal
        open={Boolean(selectedPO)}
        onClose={() => setSelectedPO(null)}
        title={`Dispatch ${selectedPO?.id}`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedPO(null)}>Cancel</Button>
            <Button
              variant="accent"
              onClick={() => {
                dispatchPurchaseOrder(selectedPO.id, {
                  dealerId,
                  vehicleNumber,
                  driverName,
                  dispatchNow: true,
                });
                toast.success(`Dispatched ${selectedPO.id}`, `Challan generated for ${vehicleNumber}`);
                setSelectedPO(null);
              }}
            >
              Confirm Dispatch
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold block mb-1">Dealer</label>
            <select
              value={dealerId}
              onChange={(e) => setDealerId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
            >
              {dealers.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Vehicle No.</label>
            <input
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md font-mono"
            />
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Driver Name</label>
            <input
              value={driverName}
              onChange={(e) => setDriverName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}

export function CnfDealersPage() {
  const cnf = useActiveCnf();
  const { dealers } = useAppStore();
  const assigned = dealers.filter((d) => d.cnfId === cnf?.id);

  return (
    <div className="space-y-6">
      <PageHeader title="Dealer Allocation Directory" subtitle={`Authorized agencies served by ${cnf?.name}`} />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {assigned.map((d) => (
          <Card key={d.id} className="p-5 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-navy-900">{d.name}</h3>
              <span className="font-mono text-xs font-semibold text-industrial-orange">{d.id}</span>
            </div>
            <p className="text-xs text-ink-secondary">{d.address}</p>
            <p className="text-xs text-ink-secondary">Proprietor: {d.proprietor} • {d.phone}</p>
            <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
              <div className="p-2 rounded bg-slate-50">Domestic: <strong>{d.domesticStock}</strong></div>
              <div className="p-2 rounded bg-slate-50">Commercial: <strong>{d.commercialStock}</strong></div>
              <div className="p-2 rounded bg-slate-50">Empty: <strong>{d.emptyStock}</strong></div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function CnfTransfersPage() {
  const { stockTransfers } = useAppStore();
  const columns = useMemo(
    () => [
      { accessorKey: 'id', header: 'Transfer ID', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
      { accessorKey: 'challan', header: 'Challan', cell: (i) => <span className="font-mono">{i.getValue()}</span> },
      { accessorKey: 'from', header: 'Origin' },
      { accessorKey: 'to', header: 'Destination' },
      { accessorKey: 'category', header: 'Grade' },
      { accessorKey: 'quantity', header: 'Qty', cell: (i) => <span className="tabular-nums font-semibold">{i.getValue()}</span> },
      { accessorKey: 'date', header: 'Date', cell: (i) => formatDate(i.getValue()) },
      { accessorKey: 'status', header: 'Status', cell: (i) => <StatusBadge status={i.getValue()} /> },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Stock Transfer History" subtitle="Complete audit trail of depot dispatches and dealer deliveries." />
      <Card className="p-5">
        <DataTable data={stockTransfers} columns={columns} exportFilename="cnf-stock-transfers.csv" />
      </Card>
    </div>
  );
}

export function CnfReportsPage() {
  const cnf = useActiveCnf();
  const { purchaseOrders } = useAppStore();
  const myOrders = purchaseOrders.filter((p) => p.assignedCnfId === cnf?.id);

  return (
    <div className="space-y-6">
      <PageHeader title="C&F Operational Reports" subtitle="Depot dispatch throughput and order fulfillment summary." />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard title="Total Handled Orders" value={myOrders.length} icon={ClipboardList} />
        <MetricCard
          title="Dispatched / Completed"
          value={myOrders.filter((p) => ['Dispatched', 'Completed'].includes(p.status)).length}
          icon={CheckCircle2}
        />
        <MetricCard
          title="Total Dispatched Volume"
          value={formatINR(myOrders.reduce((s, o) => s + o.totalAmount, 0))}
          icon={RefreshCw}
        />
      </div>
    </div>
  );
}

