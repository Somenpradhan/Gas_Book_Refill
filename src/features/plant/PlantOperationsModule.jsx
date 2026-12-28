import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Flame,
  Package,
  Plus,
  ShieldAlert,
  Warehouse,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  Button,
  Card,
  MetricCard,
  Modal,
  PageHeader,
  StatusBadge,
} from '../../components/ui/Primitives';
import { documentService } from '../../services/documentService';

const PLANT_CAPACITIES = ['19.2 kg', '21 kg', '13.5 kg', '15 kg', '14.2 kg', '19 kg', '5 kg', '47.5 kg'];

export default function PlantOperationsModule() {
  const {
    currentUser,
    plants,
    plantInventory,
    refillingRecords,
    cylinderMovements,
    dealers,
    purchaseOrders,
    recordEmptyReceiving,
    inspectAndRefillCylinders,
  } = useAppStore();

  const [selectedPlantId, setSelectedPlantId] = useState(plants?.[0]?.id || 'PL-AP-CHITTOOR');
  const [receiveModal, setReceiveModal] = useState(false);
  const [inspectBatch, setInspectBatch] = useState(null);
  const [toast, setToast] = useState('');

  const [recvForm, setRecvForm] = useState({
    dealerId: dealers?.[0]?.id || 'DLR-TN-MURUGA',
    capacity: '19.2 kg',
    quantity: 64,
    poId: '',
    vehicleNumber: '',
    notes: '',
  });

  const [inspectForm, setInspectForm] = useState({
    passedQty: 0,
    damagedQty: 0,
    rejectedQty: 0,
    notes: '',
  });

  const plant = (plants || []).find((p) => p.id === selectedPlantId) || plants?.[0];

  const scopedInventory = useMemo(
    () => (plantInventory || []).filter((i) => !selectedPlantId || i.plantId === selectedPlantId),
    [plantInventory, selectedPlantId]
  );

  const totals = useMemo(() => {
    return scopedInventory.reduce(
      (acc, i) => ({
        empty: acc.empty + i.empty,
        filled: acc.filled + i.filled,
        awaitingInspection: acc.awaitingInspection + i.awaitingInspection,
        damaged: acc.damaged + i.damaged,
        rejected: acc.rejected + i.rejected,
        awaitingRepair: acc.awaitingRepair + i.awaitingRepair,
        dispatched: acc.dispatched + i.dispatched,
        returned: acc.returned + i.returned,
      }),
      { empty: 0, filled: 0, awaitingInspection: 0, damaged: 0, rejected: 0, awaitingRepair: 0, dispatched: 0, returned: 0 }
    );
  }, [scopedInventory]);

  const handleReceiveEmpty = (e) => {
    e.preventDefault();
    const dlr = dealers.find((d) => d.id === recvForm.dealerId);
    const created = recordEmptyReceiving({
      plantId: plant.id,
      dealerId: recvForm.dealerId,
      dealerName: dlr?.name || 'Authorized Dealer',
      capacity: recvForm.capacity,
      quantity: recvForm.quantity,
      poId: recvForm.poId,
      vehicleNumber: recvForm.vehicleNumber,
      notes: recvForm.notes,
    });
    if (created) {
      setToast(`Recorded ${recvForm.quantity} × ${recvForm.capacity} empty cylinders into Awaiting Inspection. Filled stock stays unchanged until inspection passes.`);
      setReceiveModal(false);
      setTimeout(() => setToast(''), 4500);
    }
  };

  const openInspectModal = (rec) => {
    setInspectBatch(rec);
    setInspectForm({
      passedQty: rec.emptyReceived,
      damagedQty: 0,
      rejectedQty: 0,
      notes: rec.notes || '',
    });
  };

  const handleInspectSubmit = (e) => {
    e.preventDefault();
    if (!inspectBatch) return;
    const sum = Number(inspectForm.passedQty) + Number(inspectForm.damagedQty) + Number(inspectForm.rejectedQty);
    if (sum !== inspectBatch.emptyReceived) {
      setToast(`Inspection split (${sum}) must equal received shells (${inspectBatch.emptyReceived}).`);
      return;
    }
    const ok = inspectAndRefillCylinders({
      refillRecordId: inspectBatch.id,
      passedQty: inspectForm.passedQty,
      damagedQty: inspectForm.damagedQty,
      rejectedQty: inspectForm.rejectedQty,
      notes: inspectForm.notes,
    });
    if (ok) {
      setToast(`Batch ${inspectBatch.id} verified & refilled: ${inspectForm.passedQty} added to Filled Inventory.`);
      setInspectBatch(null);
      setTimeout(() => setToast(''), 4500);
    }
  };

  const generatePlantDoc = (docKind, rec = null) => {
    const actor = currentUser?.name || plant?.operator || 'Plant Operator';
    const today = new Date().toISOString().slice(0, 10);

    if (docKind === 'plant_stock_report') {
      const fields = {};
      scopedInventory.forEach((row) => {
        fields[`${row.capacity} Stock Breakdown`] =
          `Empty: ${row.empty} | Filled: ${row.filled} | Inspecting: ${row.awaitingInspection} | Damaged: ${row.damaged} | Rejected: ${row.rejected}`;
      });
      documentService.downloadPdf('operational', {
        title: 'Plant Cylinder Stock Reconciliation Report',
        docNumber: `PSR-${plant.code}-${today.replace(/-/g, '')}`,
        date: today,
        plantName: plant.name,
        location: plant.address,
        employeeName: actor,
        fields,
        notes: 'Empty, Filled, Awaiting Inspection, Damaged, Rejected & Repair inventories maintained strictly in separate buckets.',
      }, `Plant-Stock-${plant.code}`);
      return;
    }

    if (!rec) return;

    const configs = {
      empty_receiving_note: {
        title: 'Empty Cylinder Receiving Note',
        prefix: 'ERN',
        notes: 'Cylinders received into Empty / Awaiting Inspection staging bay; NOT credited to Filled stock yet.',
      },
      refilling_report: {
        title: 'LPG Cylinder Refilling Report',
        prefix: 'RFR',
        notes: rec.notes || 'Carousel refilling completed post valve & tare verification.',
      },
      inspection_report: {
        title: 'Pre-Fill Cylinder Inspection Report',
        prefix: 'CIR',
        notes: 'Hydrostatic due date, foot ring, bung & valve safety check summary.',
      },
      damaged_report: {
        title: 'Damaged / Rejected Cylinder Report',
        prefix: 'DCR',
        notes: 'Segregated for valve repair or statutory scrapping.',
      },
      loading_sheet: {
        title: 'Plant Loading Preparation Sheet',
        prefix: 'LDS',
        notes: 'Prepared for Dispatch Manager vehicle loading gate pass.',
      },
    };
    const cfg = configs[docKind];
    const docNumber = `${cfg.prefix}-${rec.id.replace('RFL-', '')}`;
    documentService.downloadPdf('operational', {
      title: cfg.title,
      docNumber,
      date: rec.date,
      plantName: rec.plantName,
      location: rec.dealerName,
      employeeName: rec.operatorName || actor,
      fields: {
        'Dealer / Agency': rec.dealerName,
        'Related PO': rec.poId || 'Direct Plant Log',
        'Vehicle Number': rec.vehicleNumber || 'Pending Vehicle Assignment',
        'Cylinder Capacity': rec.capacity,
        'Empty Received': `${rec.emptyReceived} Nos`,
        'Passed Inspection': `${rec.inspectedPassed} Nos`,
        'Damaged / Rejected': `${rec.rejectedDamaged} Nos`,
        'Filled & Refilled Qty': `${rec.refilledQuantity} Nos`,
        Status: rec.status,
      },
      notes: cfg.notes,
    }, docNumber);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Plant Operations & Cylinder Reconciliation"
        subtitle="Track Empty Receiving, Pre-Fill Inspection, Refilling, Damaged/Repair Segregation, and Filled Inventory across 19.2 kg, 21 kg, 13.5 kg & 15 kg capacities."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedPlantId}
              onChange={(e) => setSelectedPlantId(e.target.value)}
              className="px-3 py-2 text-xs font-semibold rounded-lg border border-surface-border bg-white text-navy-900"
            >
              {(plants || []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <Button variant="secondary" onClick={() => generatePlantDoc('plant_stock_report')}>
              <Download className="w-4 h-4" /> F. Plant Stock Report PDF
            </Button>
            <Button variant="primary" onClick={() => setReceiveModal(true)}>
              <Plus className="w-4 h-4" /> Record Empty Receiving
            </Button>
          </div>
        }
      />

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
        <div>
          <strong>Plant Integrity Control:</strong> Empty returns always enter <strong>Empty / Awaiting Inspection</strong> first. Cylinders are NEVER added to <strong>Filled Inventory</strong> until valve & hydrostatic inspection passes.
        </div>
      </div>

      {/* 8 Separate Cylinder Inventory Buckets */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard title="Filled Cylinders (Ready)" value={totals.filled.toLocaleString('en-IN')} icon={Flame} accent />
        <MetricCard title="Empty Cylinder Shells" value={totals.empty.toLocaleString('en-IN')} icon={Package} />
        <MetricCard title="Awaiting Inspection" value={totals.awaitingInspection.toLocaleString('en-IN')} icon={ClipboardCheck} />
        <MetricCard
          title="Damaged / Rejected / Repair"
          value={`${totals.damaged} Dmg • ${totals.rejected} Rej • ${totals.awaitingRepair} Rep`}
          icon={AlertTriangle}
        />
      </div>

      {/* Plant Inventory Matrix by Cylinder Capacity */}
      <Card className="p-5">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-navy-900 font-heading">Stock Reconciliation by Capacity — {plant?.name || ''}</h3>
          <p className="text-xs text-ink-secondary">All 8 cylinder lifecycle buckets maintained independently per pack size</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-surface-border text-ink-secondary uppercase tracking-wider text-[11px]">
                <th className="pb-2.5 pr-3">Capacity</th>
                <th className="pb-2.5 pr-3 text-right">Empty</th>
                <th className="pb-2.5 pr-3 text-right">Awaiting Insp.</th>
                <th className="pb-2.5 pr-3 text-right text-emerald-700">Filled</th>
                <th className="pb-2.5 pr-3 text-right">Damaged</th>
                <th className="pb-2.5 pr-3 text-right">Rejected</th>
                <th className="pb-2.5 pr-3 text-right">Awaiting Repair</th>
                <th className="pb-2.5 pr-3 text-right">Dispatched</th>
                <th className="pb-2.5 text-right">Returned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border font-tabular">
              {scopedInventory.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-3 font-bold text-navy-900">{row.capacity}</td>
                  <td className="py-3 pr-3 text-right">{row.empty}</td>
                  <td className="py-3 pr-3 text-right font-semibold text-amber-700">{row.awaitingInspection}</td>
                  <td className="py-3 pr-3 text-right font-bold text-emerald-700">{row.filled}</td>
                  <td className="py-3 pr-3 text-right text-red-700">{row.damaged}</td>
                  <td className="py-3 pr-3 text-right text-red-700">{row.rejected}</td>
                  <td className="py-3 pr-3 text-right text-orange-700">{row.awaitingRepair}</td>
                  <td className="py-3 pr-3 text-right">{row.dispatched}</td>
                  <td className="py-3 text-right">{row.returned}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Refilling Batches & 6 Plant Document Generation */}
      <Card className="p-5">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-navy-900 font-heading">Plant Receiving, Inspection & Refilling Batches</h3>
          <p className="text-xs text-ink-secondary">Generate A. Receiving Note, B. Refilling Report, C. Inspection Report, D. Damaged Report, and E. Loading Prep Sheet</p>
        </div>
        <div className="space-y-3">
          {(refillingRecords || []).map((rec) => (
            <div key={rec.id} className="p-4 rounded-xl border border-surface-border bg-white space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-navy-900">{rec.id}</span>
                    <StatusBadge status={rec.status} />
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-100 font-semibold text-navy-900">
                      {rec.capacity}
                    </span>
                    {rec.vehicleNumber && (
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-800 font-semibold">
                        Vehicle: {rec.vehicleNumber}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-ink-secondary mt-1">
                    <strong>{rec.dealerName}</strong> • PO: <strong>{rec.poId || 'Direct'}</strong> • {rec.plantName} • Date: {rec.date}
                  </p>
                  <p className="text-xs text-navy-800 mt-1">{rec.notes}</p>
                </div>

                {rec.status === 'Pending Inspection' && (
                  <Button size="sm" variant="primary" onClick={() => openInspectModal(rec)}>
                    <ClipboardCheck className="w-3.5 h-3.5" /> Complete Inspection & Refill
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-50 p-2.5 rounded-lg">
                <div>Empty Received: <strong className="font-tabular">{rec.emptyReceived}</strong></div>
                <div>Inspection Passed: <strong className="font-tabular text-emerald-700">{rec.inspectedPassed}</strong></div>
                <div>Damaged / Rejected: <strong className="font-tabular text-red-700">{rec.rejectedDamaged}</strong></div>
                <div>Refilled Filled Stock: <strong className="font-tabular text-navy-900">{rec.refilledQuantity}</strong></div>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                <Button size="sm" variant="secondary" onClick={() => generatePlantDoc('empty_receiving_note', rec)}>
                  <Download className="w-3.5 h-3.5" /> A. Receiving Note
                </Button>
                <Button size="sm" variant="secondary" onClick={() => generatePlantDoc('refilling_report', rec)}>
                  <Download className="w-3.5 h-3.5" /> B. Refilling Report
                </Button>
                <Button size="sm" variant="secondary" onClick={() => generatePlantDoc('inspection_report', rec)}>
                  <Download className="w-3.5 h-3.5" /> C. Inspection Report
                </Button>
                <Button size="sm" variant="secondary" onClick={() => generatePlantDoc('damaged_report', rec)}>
                  <Download className="w-3.5 h-3.5" /> D. Damaged Report
                </Button>
                <Button size="sm" variant="secondary" onClick={() => generatePlantDoc('loading_sheet', rec)}>
                  <Download className="w-3.5 h-3.5" /> E. Loading Sheet
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Immutable Cylinder Movement Audit Trail */}
      <Card className="p-5">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-navy-900 font-heading">Plant Cylinder Movement Log</h3>
          <p className="text-xs text-ink-secondary">Every physical shell movement recorded with date, plant, dealer, quantity & responsible operator</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-surface-border text-ink-secondary uppercase tracking-wider text-[11px]">
                <th className="pb-2.5 pr-3">Date</th>
                <th className="pb-2.5 pr-3">Plant</th>
                <th className="pb-2.5 pr-3">Dealer</th>
                <th className="pb-2.5 pr-3">Pack</th>
                <th className="pb-2.5 pr-3 text-right">Qty</th>
                <th className="pb-2.5 pr-3">Movement Type</th>
                <th className="pb-2.5 pr-3">Related PO</th>
                <th className="pb-2.5">Operator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {(cylinderMovements || []).map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 pr-3 font-tabular text-ink-secondary">{m.date}</td>
                  <td className="py-2.5 pr-3 font-medium text-navy-900">{m.plantName}</td>
                  <td className="py-2.5 pr-3">{m.dealerName}</td>
                  <td className="py-2.5 pr-3 font-semibold">{m.capacity}</td>
                  <td className="py-2.5 pr-3 text-right font-tabular font-bold">{m.quantity}</td>
                  <td className="py-2.5 pr-3 text-navy-800">{m.movementType}</td>
                  <td className="py-2.5 pr-3 font-semibold">{m.poId || '—'}</td>
                  <td className="py-2.5 text-ink-secondary">{m.employeeName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Record Empty Cylinder Receiving Modal */}
      <Modal
        open={receiveModal}
        onClose={() => setReceiveModal(false)}
        title="Record Empty Cylinders Received at Plant"
        subtitle={`Stage shells in Empty & Awaiting Inspection at ${plant?.name || ''}`}
      >
        <form onSubmit={handleReceiveEmpty} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Returning Dealer</label>
              <select
                value={recvForm.dealerId}
                onChange={(e) => setRecvForm({ ...recvForm, dealerId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              >
                {dealers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Cylinder Capacity</label>
              <select
                value={recvForm.capacity}
                onChange={(e) => setRecvForm({ ...recvForm, capacity: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              >
                {PLANT_CAPACITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Empty Qty *</label>
              <input
                type="number"
                min={1}
                required
                value={recvForm.quantity}
                onChange={(e) => setRecvForm({ ...recvForm, quantity: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border font-tabular"
              />
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Related PO</label>
              <select
                value={recvForm.poId}
                onChange={(e) => setRecvForm({ ...recvForm, poId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              >
                <option value="">Standalone Receiving</option>
                {purchaseOrders.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.distributorName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Vehicle Number</label>
              <input
                value={recvForm.vehicleNumber}
                onChange={(e) => setRecvForm({ ...recvForm, vehicleNumber: e.target.value.toUpperCase() })}
                placeholder="TN09DK5197"
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-navy-900 mb-1">Gate Inspection Notes</label>
            <textarea
              rows={2}
              value={recvForm.notes}
              onChange={(e) => setRecvForm({ ...recvForm, notes: e.target.value })}
              placeholder="Tare weight check, collar & valve visual observations..."
              className="w-full px-3 py-2 rounded-lg border border-surface-border"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setReceiveModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              <Warehouse className="w-4 h-4" /> Log Empty Receiving Note
            </Button>
          </div>
        </form>
      </Modal>

      {/* Complete Inspection & Refill Modal */}
      <Modal
        open={Boolean(inspectBatch)}
        onClose={() => setInspectBatch(null)}
        title={inspectBatch ? `Complete Inspection & Refill — ${inspectBatch.id}` : ''}
        subtitle={inspectBatch ? `${inspectBatch.emptyReceived} × ${inspectBatch.capacity} shells from ${inspectBatch.dealerName}` : ''}
      >
        {inspectBatch && (
          <form onSubmit={handleInspectSubmit} className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-surface-border">
              Total empty shells awaiting verification: <strong className="font-tabular">{inspectBatch.emptyReceived}</strong>. The sum of Passed + Damaged + Rejected must equal {inspectBatch.emptyReceived}.
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-emerald-800 mb-1">Passed & Refilled</label>
                <input
                  type="number"
                  min={0}
                  max={inspectBatch.emptyReceived}
                  value={inspectForm.passedQty}
                  onChange={(e) => setInspectForm({ ...inspectForm, passedQty: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-emerald-300 font-tabular"
                />
              </div>
              <div>
                <label className="block font-semibold text-orange-800 mb-1">Damaged (Repair)</label>
                <input
                  type="number"
                  min={0}
                  max={inspectBatch.emptyReceived}
                  value={inspectForm.damagedQty}
                  onChange={(e) => setInspectForm({ ...inspectForm, damagedQty: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-orange-300 font-tabular"
                />
              </div>
              <div>
                <label className="block font-semibold text-red-800 mb-1">Rejected (Scrap)</label>
                <input
                  type="number"
                  min={0}
                  max={inspectBatch.emptyReceived}
                  value={inspectForm.rejectedQty}
                  onChange={(e) => setInspectForm({ ...inspectForm, rejectedQty: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-red-300 font-tabular"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Operator Remarks</label>
              <textarea
                rows={2}
                value={inspectForm.notes}
                onChange={(e) => setInspectForm({ ...inspectForm, notes: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
            <div className="pt-2 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setInspectBatch(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                <CheckCircle2 className="w-4 h-4" /> Verify & Credit Filled Stock
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
