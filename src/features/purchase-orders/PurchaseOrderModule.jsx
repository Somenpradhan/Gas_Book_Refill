import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  Eye,
  PauseCircle,
  Plus,
  Truck,
  XCircle,
} from 'lucide-react';
import { ROLES } from '../../config/brand';
import { useAppStore } from '../../store/useAppStore';
import { documentService } from '../../services/documentService';
import { formatDateTime, formatINR } from '../../utils/formatters';
import { DataTable } from '../../components/tables/DataTable';
import {
  Button,
  Card,
  ConfirmDialog,
  Modal,
  PageHeader,
  StatusBadge,
} from '../../components/ui/Primitives';
import { useToast } from '../../components/ui/ToastProvider';
import { PaymentGatewayModal } from '../payments/PaymentGatewayModal';

const STATUS_GROUPS = [
  'All',
  'Draft',
  'Submitted / Review',
  'Awaiting Payment',
  'Payment Verification',
  'C&F & Dispatch',
  'Completed',
  'Hold / Cancelled',
];

export function PurchaseOrderModule({ roleScope }) {
  const {
    currentUser,
    purchaseOrders,
    distributors,
    pricing,
    cnfAgents,
    taxConfig,
    getEffectiveDiscount,
    createPurchaseOrder,
    updatePurchaseOrderStatus,
  } = useAppStore();
  const toast = useToast();

  const role = roleScope || currentUser?.role;
  const isDistributor = role === ROLES.DISTRIBUTOR;
  const isAdmin = role === ROLES.SUPER_ADMIN;
  const isCnf = role === ROLES.CNF_AGENT;

  const [groupFilter, setGroupFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedPO, setSelectedPO] = useState(null);
  const [payPO, setPayPO] = useState(null);
  const [cancelConfirmPO, setCancelConfirmPO] = useState(null);

  const activeDistributor = useMemo(() => {
    if (isDistributor) {
      return distributors.find((d) => d.id === currentUser?.entityId) || distributors[0];
    }
    return distributors[0];
  }, [distributors, currentUser, isDistributor]);

  // Form state for Create PO
  const [formState, setFormState] = useState(() => ({
    distributorId: activeDistributor?.id || 'DIST-OD-2026-0001',
    state: activeDistributor?.state || 'Odisha',
    category: 'Domestic',
    capacity: '14.2 kg',
    quantity: 100,
    assignedCnfId: activeDistributor?.assignedCnfId || 'CNF-OD-01',
    deliveryAddress: activeDistributor?.address || '',
    notes: '',
  }));

  // Live calculation for Create PO
  const calculated = useMemo(() => {
    const dist = distributors.find((d) => d.id === formState.distributorId) || activeDistributor;
    const priceRow =
      pricing.find(
        (p) =>
          p.state === formState.state &&
          p.category === formState.category &&
          p.capacity === formState.capacity
      ) ||
      pricing.find((p) => p.state === formState.state && p.category === formState.category) ||
      pricing.find((p) => p.category === formState.category) ||
      pricing[0];

    const refPrice = priceRow ? priceRow.referencePrice : 950;
    const customDiscount = getEffectiveDiscount(formState.distributorId, formState.category, refPrice);
    const discount = customDiscount !== null ? customDiscount : priceRow?.defaultDiscount || 0;
    const finalUnitPrice = Math.max(0, refPrice - discount);
    const qty = Math.max(1, Number(formState.quantity || 0));
    const orderAmount = finalUnitPrice * qty;
    const gstPercent =
      formState.category === 'Commercial'
        ? taxConfig.commercialGstPercent
        : taxConfig.domesticGstPercent;
    const handling = qty * taxConfig.handlingChargePerCylinder;
    const gstAmount = Math.round((orderAmount * gstPercent) / 100);
    const chargesAndTaxes = handling + gstAmount;
    const grandTotal = orderAmount + chargesAndTaxes;

    return {
      dist,
      refPrice,
      discount,
      finalUnitPrice,
      qty,
      orderAmount,
      gstPercent,
      handling,
      gstAmount,
      chargesAndTaxes,
      grandTotal,
    };
  }, [formState, distributors, activeDistributor, pricing, getEffectiveDiscount, taxConfig]);

  const scopedOrders = useMemo(() => {
    let list = purchaseOrders;
    if (isDistributor) {
      list = list.filter((p) => p.distributorId === currentUser?.entityId);
    } else if (isCnf) {
      list = list.filter((p) => p.assignedCnfId === currentUser?.entityId);
    }

    if (groupFilter === 'Draft') return list.filter((p) => p.status === 'Draft');
    if (groupFilter === 'Submitted / Review')
      return list.filter((p) => ['Submitted', 'Under Review'].includes(p.status));
    if (groupFilter === 'Awaiting Payment')
      return list.filter((p) => ['Approved', 'Awaiting Payment'].includes(p.status));
    if (groupFilter === 'Payment Verification')
      return list.filter((p) => p.status === 'Payment Under Verification');
    if (groupFilter === 'C&F & Dispatch')
      return list.filter((p) =>
        ['Payment Approved', 'Assigned to C&F', 'Ready for Dispatch', 'Dispatched'].includes(p.status)
      );
    if (groupFilter === 'Completed')
      return list.filter((p) => ['Delivered', 'Completed'].includes(p.status));
    if (groupFilter === 'Hold / Cancelled')
      return list.filter((p) => ['Cancelled', 'Rejected', 'On Hold'].includes(p.status));
    return list;
  }, [purchaseOrders, isDistributor, isCnf, currentUser, groupFilter]);

  const handleCreatePO = (saveAsDraft) => {
    if (calculated.qty < 1) {
      toast.error('Invalid Quantity', 'Enter at least 1 cylinder.');
      return;
    }
    const created = createPurchaseOrder({
      poType: 'Filled LPG',
      distributorId: calculated.dist.id,
      distributorName: calculated.dist.businessName,
      state: formState.state,
      category: formState.category,
      capacity: formState.capacity,
      quantity: calculated.qty,
      referencePriceSnapshot: calculated.refPrice,
      discountSnapshot: calculated.discount,
      finalUnitPrice: calculated.finalUnitPrice,
      chargesAndTaxes: calculated.chargesAndTaxes,
      totalAmount: calculated.grandTotal,
      deliveryAddress: formState.deliveryAddress || calculated.dist.address,
      assignedCnfId: formState.assignedCnfId,
      notes: formState.notes,
      saveAsDraft,
    });

    toast.success(
      saveAsDraft ? `Draft Saved: ${created.id}` : `Purchase Order Submitted: ${created.id}`,
      `Locked net unit rate ${formatINR(created.finalUnitPrice)}/cyl • Total ${formatINR(created.totalAmount)}`
    );
    setCreateOpen(false);
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: 'id',
        header: 'PO Reference',
        cell: (info) => <span className="font-mono font-bold text-navy-900">{info.getValue()}</span>,
      },
      {
        accessorKey: 'distributorName',
        header: 'Distributor',
        cell: (info) => (
          <div>
            <span className="font-semibold text-navy-900 block">{info.getValue()}</span>
            <span className="text-[11px] text-ink-secondary">{info.row.original.state}</span>
          </div>
        ),
      },
      {
        accessorKey: 'category',
        header: 'Cylinder Lot',
        cell: ({ row }) => (
          <div>
            <span className="font-medium">{row.original.category} – {row.original.capacity}</span>
            <span className="block text-[11px] text-ink-secondary tabular-nums">
              {row.original.quantity} {row.original.unitLabel || 'units'} @ {formatINR(row.original.finalUnitPrice)}
            </span>
            {row.original.unitVerificationFlag && (
              <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-300 text-[10px] font-semibold text-amber-800">
                Unit Verification Flagged
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'totalAmount',
        header: 'Total Payable',
        cell: (info) => <span className="font-bold tabular-nums">{formatINR(info.getValue())}</span>,
      },
      {
        accessorKey: 'assignedCnfName',
        header: 'Assigned C&F',
        cell: (info) => <span className="text-xs text-ink-secondary">{info.getValue()}</span>,
      },
      {
        accessorKey: 'status',
        header: 'Order Status',
        cell: (info) => <StatusBadge status={info.getValue()} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        cell: ({ row }) => {
          const po = row.original;
          return (
            <div className="flex items-center gap-1.5">
              <Button variant="secondary" size="sm" onClick={() => setSelectedPO(po)}>
                <Eye className="w-3.5 h-3.5" /> Details
              </Button>
              <Button variant="secondary" size="sm" onClick={() => documentService.downloadPdf('purchase_order', po, po.id)}>
                <Download className="w-3.5 h-3.5" /> PDF
              </Button>
              {isDistributor && po.status === 'Awaiting Payment' && (
                <Button variant="accent" size="sm" onClick={() => setPayPO(po)}>
                  <CreditCard className="w-3.5 h-3.5" /> Pay
                </Button>
              )}
              {isAdmin && ['Submitted', 'Under Review'].includes(po.status) && (
                <Button
                  variant="success"
                  size="sm"
                  onClick={() => {
                    updatePurchaseOrderStatus(po.id, 'Approved', 'Approved by Super Admin for payment settlement.');
                    toast.success(`PO ${po.id} Approved`, 'Moved to Awaiting Payment.');
                  }}
                >
                  Approve
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [isDistributor, isAdmin, toast, updatePurchaseOrderStatus]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchase Order Management"
        subtitle="Create, review, track, and settle filled & empty cylinder purchase orders with locked price snapshots."
        actions={
          (isDistributor || isAdmin) && (
            <Button
              variant="accent"
              onClick={() => {
                setFormState((prev) => ({
                  ...prev,
                  distributorId: activeDistributor?.id || prev.distributorId,
                  state: activeDistributor?.state || prev.state,
                  assignedCnfId: activeDistributor?.assignedCnfId || prev.assignedCnfId,
                  deliveryAddress: activeDistributor?.address || prev.deliveryAddress,
                }));
                setCreateOpen(true);
              }}
            >
              <Plus className="w-4 h-4" /> Create Purchase Order
            </Button>
          )
        }
      />

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroupFilter(g)}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
              groupFilter === g
                ? 'bg-navy-900 text-white border-navy-900'
                : 'bg-white text-ink-secondary border-surface-border hover:bg-slate-50'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <Card className="p-5">
        <DataTable
          data={scopedOrders}
          columns={columns}
          searchPlaceholder="Search PO number, distributor, state, or C&F..."
          exportFilename="purchase-orders.csv"
          exportMapper={(po) => ({
            PO: po.id,
            Type: po.poType,
            Distributor: po.distributorName,
            State: po.state,
            Category: `${po.category} ${po.capacity}`,
            Quantity: po.quantity,
            UnitRate: po.finalUnitPrice,
            GrandTotal: po.totalAmount,
            Status: po.status,
          })}
          emptyTitle="No purchase orders in this stage"
          emptyDescription="Create a new purchase order or select another lifecycle filter."
        />
      </Card>

      {/* Create PO Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Filled LPG Purchase Order"
        subtitle="Confirmed POs preserve today's price snapshot even if daily state prices change later."
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="secondary" onClick={() => handleCreatePO(true)}>
              Save as Draft
            </Button>
            <Button variant="accent" onClick={() => handleCreatePO(false)}>
              Submit Purchase Order
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            {isAdmin && (
              <div>
                <label className="text-xs font-semibold block mb-1">Distributor</label>
                <select
                  value={formState.distributorId}
                  onChange={(e) => {
                    const d = distributors.find((x) => x.id === e.target.value);
                    setFormState({
                      ...formState,
                      distributorId: e.target.value,
                      state: d?.state || formState.state,
                      assignedCnfId: d?.assignedCnfId || formState.assignedCnfId,
                      deliveryAddress: d?.address || formState.deliveryAddress,
                    });
                  }}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
                >
                  {distributors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.businessName} ({d.id})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">State Pricing Zone</label>
                <select
                  value={formState.state}
                  onChange={(e) => setFormState({ ...formState, state: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
                >
                  {[...new Set(pricing.map((p) => p.state))].map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Assigned C&amp;F Depot</label>
                <select
                  value={formState.assignedCnfId}
                  onChange={(e) => setFormState({ ...formState, assignedCnfId: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
                >
                  {cnfAgents.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.state})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-semibold block mb-1">Cylinder Category</label>
                <select
                  value={formState.category}
                  onChange={(e) => {
                    const cat = e.target.value;
                    setFormState({
                      ...formState,
                      category: cat,
                      capacity: cat === 'Domestic' ? '14.2 kg' : '19 kg',
                    });
                  }}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
                >
                  <option value="Domestic">Domestic</option>
                  <option value="Commercial">Commercial</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Cylinder Capacity</label>
                <select
                  value={formState.capacity}
                  onChange={(e) => setFormState({ ...formState, capacity: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
                >
                  {formState.category === 'Domestic' ? (
                    <>
                      <option value="14.2 kg">14.2 kg</option>
                      <option value="5 kg">5 kg</option>
                    </>
                  ) : (
                    <>
                      <option value="19 kg">19 kg</option>
                      <option value="47.5 kg">47.5 kg</option>
                    </>
                  )}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">Quantity (Cylinders)</label>
                <input
                  type="number"
                  min="1"
                  max="5000"
                  value={formState.quantity}
                  onChange={(e) => setFormState({ ...formState, quantity: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Delivery Location</label>
              <textarea
                rows={2}
                value={formState.deliveryAddress}
                onChange={(e) => setFormState({ ...formState, deliveryAddress: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
              />
            </div>

            <div>
              <label className="text-xs font-semibold block mb-1">Dispatch / Scheduling Notes</label>
              <input
                type="text"
                value={formState.notes}
                onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                placeholder="Optional bay timing or vehicle instructions..."
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
              />
            </div>
          </div>

          {/* Live Price Breakdown */}
          <div className="lg:col-span-5 bg-slate-50 border border-surface-border rounded-lg p-5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-industrial-orange">
              Real-Time Price Lock Preview
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-secondary">Reference Price ({formState.state})</span>
                <span className="font-semibold tabular-nums">{formatINR(calculated.refPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Approved Distributor Discount</span>
                <span className="font-semibold text-status-success tabular-nums">-{formatINR(calculated.discount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2">
                <span className="font-semibold text-navy-900">Final Unit Price</span>
                <span className="font-bold text-navy-900 tabular-nums">{formatINR(calculated.finalUnitPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Order Amount ({calculated.qty} × {formatINR(calculated.finalUnitPrice)})</span>
                <span className="font-semibold tabular-nums">{formatINR(calculated.orderAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Bottling &amp; Handling ({formatINR(taxConfig.handlingChargePerCylinder)}/cyl)</span>
                <span className="tabular-nums">{formatINR(calculated.handling)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Indicative GST ({calculated.gstPercent}%)</span>
                <span className="tabular-nums">{formatINR(calculated.gstAmount)}</span>
              </div>
              <div className="border-t border-slate-300 pt-3 flex justify-between text-base font-extrabold text-navy-900">
                <span>Grand Total</span>
                <span className="tabular-nums">{formatINR(calculated.grandTotal)}</span>
              </div>
            </div>
            <p className="text-[11px] text-ink-secondary leading-relaxed pt-2">
              This unit rate is locked into the purchase order snapshot upon creation. Subsequent daily price revisions will not alter this PO.
            </p>
          </div>
        </div>
      </Modal>

      {/* PO Details & Tracking Timeline Modal */}
      <Modal
        open={Boolean(selectedPO)}
        onClose={() => setSelectedPO(null)}
        title={`Purchase Order — ${selectedPO?.id}`}
        subtitle={`${selectedPO?.poType} • ${selectedPO?.distributorName} (${selectedPO?.state})`}
        size="lg"
        footer={
          selectedPO && (
            <>
              <Button variant="secondary" onClick={() => documentService.downloadPdf('purchase_order', selectedPO, selectedPO.id)}>
                <Download className="w-4 h-4" /> Download PO PDF
              </Button>
              <Button variant="secondary" onClick={() => setSelectedPO(null)}>
                Close
              </Button>
              {isDistributor && selectedPO.status === 'Draft' && (
                <Button
                  variant="accent"
                  onClick={() => {
                    updatePurchaseOrderStatus(selectedPO.id, 'Submitted', 'Draft submitted by distributor.');
                    toast.success(`PO ${selectedPO.id} Submitted`);
                    setSelectedPO(null);
                  }}
                >
                  Submit Draft PO
                </Button>
              )}
              {isDistributor && selectedPO.status === 'Awaiting Payment' && (
                <Button
                  variant="accent"
                  onClick={() => {
                    const target = selectedPO;
                    setSelectedPO(null);
                    setPayPO(target);
                  }}
                >
                  <CreditCard className="w-4 h-4" /> Proceed to Payment
                </Button>
              )}
              {isDistributor && ['Draft', 'Submitted', 'Awaiting Payment'].includes(selectedPO.status) && (
                <Button
                  variant="danger"
                  onClick={() => {
                    setCancelConfirmPO(selectedPO);
                    setSelectedPO(null);
                  }}
                >
                  Cancel Order
                </Button>
              )}
              {isAdmin && ['Submitted', 'Under Review', 'On Hold'].includes(selectedPO.status) && (
                <>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      updatePurchaseOrderStatus(selectedPO.id, 'On Hold', 'Placed on hold for quota check.');
                      toast.info(`PO ${selectedPO.id} placed On Hold`);
                      setSelectedPO(null);
                    }}
                  >
                    <PauseCircle className="w-4 h-4" /> Put On Hold
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => {
                      updatePurchaseOrderStatus(selectedPO.id, 'Rejected', 'Rejected by Super Admin.');
                      toast.error(`PO ${selectedPO.id} Rejected`);
                      setSelectedPO(null);
                    }}
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </Button>
                  <Button
                    variant="success"
                    onClick={() => {
                      updatePurchaseOrderStatus(selectedPO.id, 'Approved', 'Approved by Super Admin.');
                      toast.success(`PO ${selectedPO.id} Approved`, 'Moved to Awaiting Payment.');
                      setSelectedPO(null);
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve PO
                  </Button>
                </>
              )}
            </>
          )
        }
      >
        {selectedPO && (
          <div className="space-y-6">
            {selectedPO.unitVerificationFlag && (
              <div className="p-3.5 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-900">
                <strong>Audit Verification Flag:</strong> {selectedPO.unitVerificationFlag}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-lg bg-slate-50 border border-surface-border">
              <div>
                <p className="text-xs text-ink-secondary">Current Status</p>
                <div className="mt-1 flex items-center gap-2">
                  <StatusBadge status={selectedPO.status} />
                  <span className="text-xs text-ink-secondary">
                    Payment: <strong>{selectedPO.paymentStatus}</strong>
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-ink-secondary">Locked Grand Total</p>
                <p className="text-xl font-bold text-navy-900 tabular-nums">{formatINR(selectedPO.totalAmount)}</p>
              </div>
            </div>

            {/* Immutable Price Snapshot */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded border border-surface-border">
                <span className="text-ink-secondary block">Locked Ref Price</span>
                <span className="font-bold text-navy-900 tabular-nums">{formatINR(selectedPO.referencePriceSnapshot)}</span>
              </div>
              <div className="p-3 rounded border border-surface-border">
                <span className="text-ink-secondary block">Discount Snapshot</span>
                <span className="font-bold text-status-success tabular-nums">-{formatINR(selectedPO.discountSnapshot)}</span>
              </div>
              <div className="p-3 rounded border border-surface-border">
                <span className="text-ink-secondary block">Final Unit Rate</span>
                <span className="font-bold text-navy-900 tabular-nums">{formatINR(selectedPO.finalUnitPrice)}</span>
              </div>
              <div className="p-3 rounded border border-surface-border">
                <span className="text-ink-secondary block">Order Quantity</span>
                <span className="font-bold text-navy-900 tabular-nums">{selectedPO.quantity} × {selectedPO.capacity}</span>
              </div>
            </div>

            {selectedPO.vehicleNumber && (
              <div className="p-3.5 rounded-md bg-blue-50 border border-blue-200 text-xs text-blue-950 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <Truck className="w-4 h-4 text-blue-700" />
                  Vehicle: {selectedPO.vehicleNumber} ({selectedPO.driverName})
                </span>
                <span>Challan: <strong>{selectedPO.challanNumber}</strong></span>
                {selectedPO.assignedDealerName && <span>Dealer: <strong>{selectedPO.assignedDealerName}</strong></span>}
              </div>
            )}

            {/* History Timeline */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-ink-secondary mb-3 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Order Lifecycle History
              </h4>
              <div className="space-y-3 border-l-2 border-slate-200 pl-4 ml-1.5">
                {selectedPO.history.map((h, i) => (
                  <div key={i} className="relative">
                    <span className="w-2.5 h-2.5 rounded-full bg-industrial-orange absolute -left-[21px] top-1 ring-2 ring-white" />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-navy-900">{h.status}</span>
                      <span className="text-[11px] text-ink-secondary">{formatDateTime(h.at)}</span>
                    </div>
                    <p className="text-xs text-ink-secondary mt-0.5">{h.note}</p>
                    <p className="text-[11px] text-slate-400">By: {h.by}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <PaymentGatewayModal po={payPO} open={Boolean(payPO)} onClose={() => setPayPO(null)} />

      <ConfirmDialog
        open={Boolean(cancelConfirmPO)}
        onClose={() => setCancelConfirmPO(null)}
        title={`Cancel ${cancelConfirmPO?.id}?`}
        message="This will mark the purchase order as Cancelled and remove it from pending dispatch queues."
        confirmLabel="Yes, Cancel Order"
        variant="danger"
        onConfirm={() => {
          updatePurchaseOrderStatus(cancelConfirmPO.id, 'Cancelled', 'Cancelled by distributor.');
          toast.info(`PO ${cancelConfirmPO.id} Cancelled`);
        }}
      />
    </div>
  );
}

