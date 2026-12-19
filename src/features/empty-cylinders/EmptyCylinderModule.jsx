import React, { useMemo, useState } from 'react';
import { Cylinder, Edit3, PackageCheck, RefreshCw, ShoppingBag } from 'lucide-react';
import { ROLES } from '../../config/brand';
import { useAppStore } from '../../store/useAppStore';
import { formatINR } from '../../utils/formatters';
import {
  Button,
  Card,
  Modal,
  PageHeader,
  StatusBadge,
} from '../../components/ui/Primitives';
import { useToast } from '../../components/ui/ToastProvider';

export function EmptyCylinderModule() {
  const {
    currentUser,
    emptyTiers,
    emptyReturns,
    distributors,
    cnfAgents,
    purchaseOrders,
    taxConfig,
    createPurchaseOrder,
    createEmptyReturn,
    updateEmptyTiers,
  } = useAppStore();
  const toast = useToast();

  const isAdmin = currentUser?.role === ROLES.SUPER_ADMIN;
  const activeDist = useMemo(
    () => distributors.find((d) => d.id === currentUser?.entityId) || distributors[0],
    [distributors, currentUser]
  );

  const [capacity, setCapacity] = useState('14.2 kg');
  const [quantity, setQuantity] = useState(120);
  const [returnModal, setReturnModal] = useState(false);
  const [returnQty, setReturnQty] = useState(25);
  const [returnCap, setReturnCap] = useState('14.2 kg');
  const [returnCond, setReturnCond] = useState('Standard Hydro-test Valid');
  const [editTiersOpen, setEditTiersOpen] = useState(false);
  const [tierDrafts, setTierDrafts] = useState(emptyTiers);

  const capacityMultiplier = useMemo(() => {
    if (capacity === '5 kg') return 0.65;
    if (capacity === '19 kg') return 1.42;
    if (capacity === '47.5 kg') return 2.9;
    return 1;
  }, [capacity]);

  const activeTier = useMemo(() => {
    const qty = Math.max(1, Number(quantity || 1));
    return (
      emptyTiers.find((t) => qty >= t.minQty && (t.maxQty === null || qty <= t.maxQty)) ||
      emptyTiers[0]
    );
  }, [quantity, emptyTiers]);

  const pricingSummary = useMemo(() => {
    const qty = Math.max(1, Number(quantity || 1));
    const baseRate = Math.round((emptyTiers[0]?.pricePerCylinder || 1500) * capacityMultiplier);
    const tierPrice = activeTier.isCustomQuote
      ? null
      : Math.round(activeTier.pricePerCylinder * capacityMultiplier);
    const subtotal = tierPrice ? tierPrice * qty : 0;
    const gst = tierPrice ? Math.round((subtotal * taxConfig.emptyCylinderGstPercent) / 100) : 0;
    const grandTotal = subtotal + gst;
    const savings = tierPrice ? Math.max(0, (baseRate - tierPrice) * qty) : 0;
    return { qty, baseRate, tierPrice, subtotal, gst, grandTotal, savings };
  }, [quantity, activeTier, emptyTiers, capacityMultiplier, taxConfig]);

  const emptyOrders = useMemo(
    () =>
      purchaseOrders.filter(
        (po) =>
          po.poType === 'Empty Cylinders' &&
          (isAdmin || po.distributorId === activeDist?.id)
      ),
    [purchaseOrders, isAdmin, activeDist]
  );

  const handleOrderEmpty = () => {
    if (!activeDist) return;
    const unitPrice = pricingSummary.tierPrice || Math.round(1100 * capacityMultiplier);
    const total = pricingSummary.tierPrice
      ? pricingSummary.grandTotal
      : Math.round(unitPrice * pricingSummary.qty * 1.18);

    const created = createPurchaseOrder({
      poType: 'Empty Cylinders',
      distributorId: activeDist.id,
      distributorName: activeDist.businessName,
      state: activeDist.state,
      category: 'Empty',
      capacity,
      quantity: pricingSummary.qty,
      referencePriceSnapshot: pricingSummary.baseRate,
      discountSnapshot: Math.max(0, pricingSummary.baseRate - unitPrice),
      finalUnitPrice: unitPrice,
      chargesAndTaxes: total - unitPrice * pricingSummary.qty,
      totalAmount: total,
      deliveryAddress: activeDist.address,
      assignedCnfId: activeDist.assignedCnfId,
      notes: activeTier.isCustomQuote
        ? `Custom Bulk Quotation Request (${pricingSummary.qty} empty ${capacity} shells)`
        : `Empty Cylinder Bulk Tier: ${activeTier.label}`,
      saveAsDraft: false,
    });

    toast.success(
      activeTier.isCustomQuote ? `Custom Quotation PO Created: ${created.id}` : `Empty Cylinder PO Submitted: ${created.id}`,
      `Tier ${activeTier.label} • Total ${formatINR(created.totalAmount)}`
    );
  };

  const handleLogReturn = (e) => {
    e.preventDefault();
    createEmptyReturn({
      distributorId: activeDist.id,
      distributorName: activeDist.businessName,
      capacity: returnCap,
      quantity: returnQty,
      condition: returnCond,
      targetCnfId: activeDist.assignedCnfId,
    });
    toast.success('Empty Cylinder Return Dispatched', `${returnQty} × ${returnCap} shells logged for C&F intake.`);
    setReturnModal(false);
  };

  const handleSaveTiers = (e) => {
    e.preventDefault();
    updateEmptyTiers(tierDrafts);
    toast.success('Bulk Pricing Tiers Updated');
    setEditTiersOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Empty Cylinder Procurement & Returns"
        subtitle="Dedicated bulk purchasing tiers for empty steel shells, stock tracking, and depot return manifests."
        actions={
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Button
                variant="secondary"
                onClick={() => {
                  setTierDrafts(emptyTiers);
                  setEditTiersOpen(true);
                }}
              >
                <Edit3 className="w-4 h-4" /> Edit Bulk Tiers
              </Button>
            )}
            <Button variant="primary" onClick={() => setReturnModal(true)}>
              <RefreshCw className="w-4 h-4" /> Log Empty Return
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Bulk Pricing Tier Table + Order Calculator */}
        <Card className="lg:col-span-7 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-navy-900 font-heading flex items-center gap-2">
                <Cylinder className="w-4 h-4 text-industrial-orange" />
                Bulk Empty Cylinder Order Calculator
              </h2>
              <p className="text-xs text-ink-secondary mt-0.5">
                Pricing tier is selected automatically as you adjust order quantity.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold block mb-1">Cylinder Capacity</label>
              <select
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
              >
                <option value="14.2 kg">14.2 kg Domestic Shell</option>
                <option value="5 kg">5 kg Compact Shell</option>
                <option value="19 kg">19 kg Commercial Shell</option>
                <option value="47.5 kg">47.5 kg Industrial Shell</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Order Quantity</label>
              <input
                type="number"
                min="1"
                max="5000"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md tabular-nums font-semibold"
              />
            </div>
          </div>

          {/* Tier highlights */}
          <div className="overflow-x-auto border border-surface-border rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-surface-border text-ink-secondary uppercase tracking-wider">
                  <th className="py-2.5 px-3">Quantity Slab</th>
                  <th className="py-2.5 px-3 text-right">14.2 kg Base Rate</th>
                  <th className="py-2.5 px-3 text-right">Adjusted ({capacity})</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {emptyTiers.map((tier) => {
                  const isActive = tier.id === activeTier.id;
                  const adjPrice = tier.isCustomQuote
                    ? null
                    : Math.round(tier.pricePerCylinder * capacityMultiplier);
                  return (
                    <tr key={tier.id} className={isActive ? 'bg-orange-50/80 font-semibold' : ''}>
                      <td className="py-2.5 px-3 text-navy-900">{tier.label}</td>
                      <td className="py-2.5 px-3 text-right tabular-nums">
                        {tier.isCustomQuote ? 'Custom Quote' : formatINR(tier.pricePerCylinder)}
                      </td>
                      <td className="py-2.5 px-3 text-right tabular-nums text-navy-900">
                        {adjPrice ? formatINR(adjPrice) : 'Quotation'}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {isActive ? (
                          <span className="px-2 py-0.5 rounded bg-industrial-orange text-white text-[10px] font-bold">
                            ACTIVE TIER
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Order Summary Box */}
        <Card className="lg:col-span-5 p-6 flex flex-col justify-between bg-slate-50/50">
          <div className="space-y-4">
            <h3 className="text-base font-bold text-navy-900 font-heading">Order &amp; Bulk Savings Summary</h3>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-secondary">Selected Capacity</span>
                <span className="font-semibold text-navy-900">{capacity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Quantity</span>
                <span className="font-semibold text-navy-900 tabular-nums">{pricingSummary.qty} shells</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Applicable Pricing Tier</span>
                <span className="font-semibold text-industrial-orange">{activeTier.label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Unit Price per Cylinder</span>
                <span className="font-bold text-navy-900 tabular-nums">
                  {pricingSummary.tierPrice ? formatINR(pricingSummary.tierPrice) : 'Custom Quotation'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Bulk Tier Savings</span>
                <span className="font-bold text-status-success tabular-nums">
                  {pricingSummary.tierPrice ? formatINR(pricingSummary.savings) : 'Negotiated'}
                </span>
              </div>
              {pricingSummary.tierPrice && (
                <>
                  <div className="flex justify-between border-t border-slate-200 pt-2">
                    <span className="text-ink-secondary">Taxable Subtotal</span>
                    <span className="font-semibold tabular-nums">{formatINR(pricingSummary.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">Indicative GST ({taxConfig.emptyCylinderGstPercent}%)</span>
                    <span className="tabular-nums">{formatINR(pricingSummary.gst)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-300 pt-2 text-base font-extrabold text-navy-900">
                    <span>Total Purchase Amount</span>
                    <span className="tabular-nums">{formatINR(pricingSummary.grandTotal)}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="pt-5 space-y-2">
            <Button variant="accent" className="w-full" size="lg" onClick={handleOrderEmpty}>
              <ShoppingBag className="w-4 h-4" />
              {activeTier.isCustomQuote ? 'Submit 500+ Custom Quote PO' : 'Generate Empty Cylinder PO'}
            </Button>
            <p className="text-[11px] text-ink-secondary text-center">
              Creates a Purchase Order routed for payment &amp; Empty Cylinder Invoice generation.
            </p>
          </div>
        </Card>
      </div>

      {/* Empty Stock + Orders + Returns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-3 flex items-center gap-2">
            <PackageCheck className="w-4 h-4 text-industrial-orange" />
            Empty Cylinder Purchase Orders
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-surface-border text-ink-secondary uppercase">
                  <th className="py-2 pr-3">PO No.</th>
                  <th className="py-2 pr-3">Capacity</th>
                  <th className="py-2 pr-3 text-right">Qty</th>
                  <th className="py-2 pr-3 text-right">Total</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {emptyOrders.map((po) => (
                  <tr key={po.id}>
                    <td className="py-2.5 pr-3 font-mono font-semibold">{po.id}</td>
                    <td className="py-2.5 pr-3">{po.capacity}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{po.quantity}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums font-semibold">{formatINR(po.totalAmount)}</td>
                    <td className="py-2.5 text-right">
                      <StatusBadge status={po.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-3 flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-industrial-orange" />
            Empty Cylinder Return Manifests
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-surface-border text-ink-secondary uppercase">
                  <th className="py-2 pr-3">Return ID</th>
                  <th className="py-2 pr-3">Capacity</th>
                  <th className="py-2 pr-3 text-right">Qty</th>
                  <th className="py-2 pr-3">C&amp;F Depot</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {emptyReturns.map((ret) => (
                  <tr key={ret.id}>
                    <td className="py-2.5 pr-3 font-mono font-semibold">{ret.id}</td>
                    <td className="py-2.5 pr-3">{ret.capacity}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">{ret.quantity}</td>
                    <td className="py-2.5 pr-3 text-ink-secondary">{ret.targetCnfName}</td>
                    <td className="py-2.5 text-right">
                      <StatusBadge status={ret.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Log Return Modal */}
      <Modal
        open={returnModal}
        onClose={() => setReturnModal(false)}
        title="Log Empty Cylinder Return to C&F Depot"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setReturnModal(false)}>
              Cancel
            </Button>
            <Button type="submit" form="empty-return-form" variant="accent">
              Dispatch Return
            </Button>
          </>
        }
      >
        <form id="empty-return-form" onSubmit={handleLogReturn} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold block mb-1">Cylinder Capacity</label>
            <select
              value={returnCap}
              onChange={(e) => setReturnCap(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
            >
              <option value="14.2 kg">14.2 kg</option>
              <option value="5 kg">5 kg</option>
              <option value="19 kg">19 kg</option>
              <option value="47.5 kg">47.5 kg</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Return Quantity</label>
            <input
              type="number"
              min="1"
              value={returnQty}
              onChange={(e) => setReturnQty(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
            />
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Condition / Inspection Status</label>
            <select
              value={returnCond}
              onChange={(e) => setReturnCond(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
            >
              <option>Standard Hydro-test Valid</option>
              <option>Valve Inspection Pending</option>
              <option>Damaged / Statutory Re-test Due</option>
            </select>
          </div>
        </form>
      </Modal>

      {/* Admin Edit Tiers Modal */}
      <Modal
        open={editTiersOpen}
        onClose={() => setEditTiersOpen(false)}
        title="Configure Empty Cylinder Bulk Pricing Tiers"
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditTiersOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="edit-tiers-form" variant="accent">
              Save Tier Pricing
            </Button>
          </>
        }
      >
        <form id="edit-tiers-form" onSubmit={handleSaveTiers} className="space-y-3">
          {tierDrafts.map((t, idx) => (
            <div key={t.id} className="flex items-center justify-between gap-3 p-2.5 rounded border border-surface-border">
              <span className="text-xs font-semibold text-navy-900">{t.label}</span>
              {t.isCustomQuote ? (
                <span className="text-xs text-ink-secondary">Custom Quotation</span>
              ) : (
                <input
                  type="number"
                  value={t.pricePerCylinder}
                  onChange={(e) => {
                    const next = [...tierDrafts];
                    next[idx] = { ...t, pricePerCylinder: Number(e.target.value) };
                    setTierDrafts(next);
                  }}
                  className="w-32 px-2.5 py-1.5 text-sm border border-surface-border rounded text-right tabular-nums"
                />
              )}
            </div>
          ))}
        </form>
      </Modal>
    </div>
  );
}

