import React, { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardList, Download, FileText, Package, Store, Truck } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatDate, formatINR } from '../../utils/formatters';
import { documentService } from '../../services/documentService';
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

function useActiveDealer() {
  const { currentUser, dealers } = useAppStore();
  return useMemo(
    () => dealers.find((d) => d.id === currentUser?.entityId) || dealers[0],
    [dealers, currentUser]
  );
}

export function DealerDashboard() {
  const dealer = useActiveDealer();
  const { purchaseOrders, invoices, paymentReceipts, ewayBills, confirmDealerDelivery } = useAppStore();
  const toast = useToast();

  const [confirmPO, setConfirmPO] = useState(null);
  const [podNote, setPodNote] = useState('All cylinders inspected, seals intact & received.');

  const myOrders = useMemo(
    () => purchaseOrders.filter((p) => p.assignedDealerId === dealer?.id),
    [purchaseOrders, dealer]
  );
  const incoming = myOrders.filter((p) => ['Ready for Dispatch', 'Dispatched'].includes(p.status));

  const handleConfirm = (e) => {
    e.preventDefault();
    confirmDealerDelivery(confirmPO.id, podNote);
    toast.success(`Delivery Confirmed: ${confirmPO.id}`, 'Cylinder stock credited and order marked Completed.');
    setConfirmPO(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Dealer Operations — ${dealer?.name}`}
        subtitle={`Agency ID: ${dealer?.id} • ${dealer?.city}, ${dealer?.state}`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Domestic Cylinder Stock"
          value={`${dealer?.domesticStock || 0} cyl`}
          subtitle="14.2 kg & 5 kg available"
          icon={Package}
        />
        <MetricCard
          title="Commercial Stock"
          value={`${dealer?.commercialStock || 0} cyl`}
          subtitle="19 kg & 47.5 kg available"
          icon={Store}
        />
        <MetricCard
          title="Empty Shell Stock"
          value={`${dealer?.emptyStock || 0} cyl`}
          subtitle="Ready for C&F return"
          icon={ClipboardList}
        />
        <MetricCard
          title="Incoming Shipments"
          value={incoming.length}
          subtitle="Awaiting receipt confirmation"
          icon={Truck}
          accent
        />
      </div>

      <Card className="p-5">
        <h3 className="text-sm font-bold text-navy-900 font-heading mb-4">
          Incoming Shipments &amp; Assigned Orders
        </h3>
        <div className="space-y-3">
          {myOrders.map((po) => (
            <div
              key={po.id}
              className="p-4 rounded-lg border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sm text-navy-900">{po.id}</span>
                  <StatusBadge status={po.status} />
                </div>
                <p className="text-xs text-ink-secondary mt-1">
                  {po.quantity} × {po.capacity} ({po.category}) • Distributor: {po.distributorName}
                </p>
                {po.vehicleNumber && (
                  <p className="text-xs text-navy-900 mt-1">
                    Vehicle: <span className="font-mono font-semibold">{po.vehicleNumber}</span> • Challan:{' '}
                    <span className="font-mono">{po.challanNumber}</span>
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => documentService.downloadPdf('purchase_order', po, po.id)}
                >
                  <Download className="w-3.5 h-3.5" /> PO PDF
                </Button>
                {(() => {
                  const inv = invoices.find((i) => i.poId === po.id || i.invoiceNumber === po.invoiceNumber);
                  const rcpt = (paymentReceipts || []).find((r) => r.poId === po.id);
                  const ewb = (ewayBills || []).find((e) => e.poId === po.id || e.ewayBillNumber === po.ewayBillNumber);
                  return (
                    <>
                      {rcpt && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => documentService.downloadPdf('payment_receipt', rcpt, rcpt.receiptNumber)}
                        >
                          <FileText className="w-3.5 h-3.5" /> Receipt
                        </Button>
                      )}
                      {inv && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => documentService.downloadPdf('tax_invoice', inv, inv.invoiceNumber)}
                        >
                          <Download className="w-3.5 h-3.5" /> Tax Invoice
                        </Button>
                      )}
                      {ewb && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => documentService.downloadPdf('eway_bill', ewb, `EWB-${ewb.ewayBillNumber}`)}
                        >
                          <Download className="w-3.5 h-3.5" /> E-Way Bill
                        </Button>
                      )}
                    </>
                  );
                })()}
                {po.status === 'Dispatched' && (
                  <Button variant="success" size="sm" onClick={() => setConfirmPO(po)}>
                    <CheckCircle2 className="w-4 h-4" /> Confirm Receipt (POD)
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal
        open={Boolean(confirmPO)}
        onClose={() => setConfirmPO(null)}
        title={`Confirm Cylinder Receipt — ${confirmPO?.id}`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmPO(null)}>Cancel</Button>
            <Button type="submit" form="pod-confirm-form" variant="success">Confirm POD &amp; Credit Stock</Button>
          </>
        }
      >
        <form id="pod-confirm-form" onSubmit={handleConfirm} className="space-y-3">
          <p className="text-xs text-ink-secondary">
            Confirming receipt of <strong>{confirmPO?.quantity} × {confirmPO?.capacity}</strong> cylinders dispatched via{' '}
            <span className="font-mono">{confirmPO?.vehicleNumber}</span>.
          </p>
          <div>
            <label className="text-xs font-semibold block mb-1">Inspection &amp; POD Remarks</label>
            <textarea
              rows={3}
              value={podNote}
              onChange={(e) => setPodNote(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function DealerOrdersPage({ shipmentsOnly = false }) {
  const dealer = useActiveDealer();
  const { purchaseOrders, confirmDealerDelivery } = useAppStore();
  const toast = useToast();

  const rows = useMemo(() => {
    const mine = purchaseOrders.filter((p) => p.assignedDealerId === dealer?.id);
    return shipmentsOnly ? mine.filter((p) => ['Ready for Dispatch', 'Dispatched'].includes(p.status)) : mine;
  }, [purchaseOrders, dealer, shipmentsOnly]);

  const columns = useMemo(
    () => [
      { accessorKey: 'id', header: 'PO Ref', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
      { accessorKey: 'distributorName', header: 'Distributor' },
      { id: 'lot', header: 'Lot', cell: ({ row }) => `${row.original.quantity} × ${row.original.capacity}` },
      { accessorKey: 'challanNumber', header: 'Challan', cell: (i) => i.getValue() || '—' },
      { accessorKey: 'vehicleNumber', header: 'Vehicle', cell: (i) => i.getValue() || '—' },
      { accessorKey: 'status', header: 'Status', cell: (i) => <StatusBadge status={i.getValue()} /> },
      {
        id: 'act',
        header: 'Action',
        cell: ({ row }) =>
          row.original.status === 'Dispatched' ? (
            <Button
              variant="success"
              size="sm"
              onClick={() => {
                confirmDealerDelivery(row.original.id, 'Received & verified at dealer yard.');
                toast.success(`POD Confirmed for ${row.original.id}`);
              }}
            >
              Confirm Receipt
            </Button>
          ) : (
            <span className="text-xs text-ink-secondary">—</span>
          ),
      },
    ],
    [confirmDealerDelivery, toast]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={shipmentsOnly ? 'Incoming Shipments' : 'Assigned Dealer Orders'}
        subtitle={`${dealer?.name} (${dealer?.id})`}
      />
      <Card className="p-5">
        <DataTable data={rows} columns={columns} searchPlaceholder="Search PO or challan..." />
      </Card>
    </div>
  );
}

export function DealerInventoryPage() {
  const dealer = useActiveDealer();
  return (
    <div className="space-y-6">
      <PageHeader title="Dealer Cylinder Inventory" subtitle={`${dealer?.name} • Live Agency Stock`} />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard title="Domestic Stock" value={`${dealer?.domesticStock} cyl`} subtitle="14.2 kg & 5 kg" icon={Package} />
        <MetricCard title="Commercial Stock" value={`${dealer?.commercialStock} cyl`} subtitle="19 kg & 47.5 kg" icon={Store} />
        <MetricCard title="Empty Cylinders" value={`${dealer?.emptyStock} cyl`} subtitle="Awaiting pickup" icon={ClipboardList} />
      </div>
    </div>
  );
}

export function DealerMovementsPage() {
  const dealer = useActiveDealer();
  const { stockTransfers } = useAppStore();
  const myTransfers = stockTransfers.filter((t) => t.to.includes(dealer?.id));

  return (
    <div className="space-y-6">
      <PageHeader title="Stock Movement Records" subtitle={`Inbound deliveries & stock credits for ${dealer?.name}`} />
      <Card className="p-5">
        <DataTable
          data={myTransfers}
          columns={[
            { accessorKey: 'id', header: 'Movement ID', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
            { accessorKey: 'challan', header: 'Challan', cell: (i) => <span className="font-mono">{i.getValue()}</span> },
            { accessorKey: 'from', header: 'Dispatched From' },
            { accessorKey: 'category', header: 'Grade' },
            { accessorKey: 'quantity', header: 'Qty' },
            { accessorKey: 'date', header: 'Date', cell: (i) => formatDate(i.getValue()) },
            { accessorKey: 'status', header: 'Status', cell: (i) => <StatusBadge status={i.getValue()} /> },
          ]}
        />
      </Card>
    </div>
  );
}

export function DealerProfilePage() {
  const dealer = useActiveDealer();
  return (
    <div className="space-y-6">
      <PageHeader title="Dealer Agency Profile" subtitle={dealer?.id} />
      <Card className="p-6 max-w-2xl space-y-3 text-sm">
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div><span className="text-ink-secondary block">Agency Name</span><strong className="text-navy-900">{dealer?.name}</strong></div>
          <div><span className="text-ink-secondary block">Proprietor</span><strong className="text-navy-900">{dealer?.proprietor}</strong></div>
          <div><span className="text-ink-secondary block">Phone</span><span>{dealer?.phone}</span></div>
          <div><span className="text-ink-secondary block">Email</span><span>{dealer?.email}</span></div>
          <div className="col-span-2"><span className="text-ink-secondary block">Address</span><span>{dealer?.address}</span></div>
        </div>
      </Card>
    </div>
  );
}

