import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileCheck2,
  Plus,
  ShieldAlert,
  Truck,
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
import { formatINR } from '../../utils/formatters';
import { documentService } from '../../services/documentService';

export default function EWayBillModule({ readOnly = false }) {
  const { ewayBills, invoices, purchaseOrders, dealers, upsertEWayBill } = useAppStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    ewayBillNumber: '',
    validUpto: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    invoiceNumber: invoices?.[0]?.invoiceNumber || 'AP26-27/TPPL/19',
    poId: purchaseOrders?.[0]?.id || '',
    dispatchLocation: '122C Gangadhara Nellore, Industrial Area GD Nellore, Chittoor, Andhra Pradesh - 517125',
    dealerName: 'JAYJI BIZ',
    dealerGstin: '33AAWFJ9879Q1ZU',
    deliveryLocation: 'No 117, Vepery Briklin Road, Purasawalkam, Chennai, Tamil Nadu - 600010',
    vehicleNumber: '',
    transportMode: 'Road',
    distanceKm: 165,
    goodsDescription: 'DOMESTIC LPG / LPG Commercial Cylinders',
    hsn: '27111900 / 271119',
    quantityLabel: '',
    taxableValue: 0,
    taxAmount: 0,
    totalInvoiceValue: 0,
    attachedPdfName: '',
  });

  const handleInvoiceChange = (invNo) => {
    const inv = invoices.find((i) => i.invoiceNumber === invNo);
    if (!inv) {
      setForm((f) => ({ ...f, invoiceNumber: invNo }));
      return;
    }
    const taxable = (inv.items || []).reduce((a, b) => a + Number(b.taxableAmount || 0), 0);
    setForm((f) => ({
      ...f,
      invoiceNumber: inv.invoiceNumber,
      poId: inv.poId || '',
      dealerName: inv.distributorName,
      dealerGstin: inv.distributorGstin || '',
      deliveryLocation: inv.deliveryAddress || inv.billingAddress,
      vehicleNumber: inv.vehicleNumber || '',
      quantityLabel: (inv.items || []).map((i) => `${i.quantity} ${i.unit || 'Units'}`).join(' + '),
      taxableValue: Number(taxable.toFixed(2)),
      taxAmount: Number(inv.taxAmount || 0),
      totalInvoiceValue: Number(inv.grandTotal || 0),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.ewayBillNumber.trim()) return;
    upsertEWayBill({
      ...form,
      supplierName: 'TRINETRA PETROLEUM PRIVATE LIMITED',
      supplierGstin: '37AAHCT7780J1ZN',
      distanceKm: Number(form.distanceKm || 0),
      taxableValue: Number(form.taxableValue || 0),
      taxAmount: Number(form.taxAmount || 0),
      totalInvoiceValue: Number(form.totalInvoiceValue || 0),
    });
    setToast(`E-Way Bill ${form.ewayBillNumber} linked cleanly to Invoice ${form.invoiceNumber} and Vehicle ${form.vehicleNumber}.`);
    setModalOpen(false);
    setTimeout(() => setToast(''), 4000);
  };

  const downloadDispatchAck = (ewb) => {
    documentService.downloadPdf(
      'operational',
      {
        title: 'Dispatch Delivery Acknowledgement',
        docNumber: `ACK-${ewb.ewayBillNumber.slice(-6)}`,
        date: ewb.generatedAt.slice(0, 10),
        plantName: ewb.supplierName,
        location: ewb.deliveryLocation,
        employeeName: `Vehicle ${ewb.vehicleNumber}`,
        fields: {
          'E-Way Bill Number': ewb.ewayBillNumber,
          'Linked Tax Invoice': ewb.invoiceNumber,
          'Related PO': ewb.poId || '—',
          'Recipient Dealer': `${ewb.dealerName} (${ewb.dealerGstin})`,
          'Vehicle Registration': ewb.vehicleNumber,
          'Goods & Quantity': `${ewb.goodsDescription} (${ewb.quantityLabel})`,
          'Total Invoice Value': formatINR(ewb.totalInvoiceValue),
        },
        notes: 'Signed acknowledgement confirming physical cylinder delivery at dealer premises.',
      },
      `Acknowledgement-${ewb.ewayBillNumber}`
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="E-Way Bill & Dispatch Compliance"
        subtitle="Link official NIC E-Way Bills with Tax Invoices, Purchase Orders, and Vehicle Dispatches."
        actions={
          !readOnly && (
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              <Plus className="w-4 h-4" /> Link / Upload E-Way Bill
            </Button>
          )
        }
      />

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-blue-700" />
        <div>
          <strong>Statutory Accuracy Guard:</strong> Never fabricate official GST E-Way Bill numbers. Enter an official NIC E-Way Bill reference or upload the portal-generated PDF — this system preserves the exact number and stores an internal reference summary ready for GSP/NIC API hooks.
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard title="Active E-Way Bills" value={(ewayBills || []).length} icon={FileCheck2} />
        <MetricCard title="Vehicles Linked" value={(ewayBills || []).filter((e) => e.vehicleNumber).length} icon={Truck} accent />
        <MetricCard
          title="Covered Invoice Value"
          value={formatINR((ewayBills || []).reduce((a, e) => a + Number(e.totalInvoiceValue || 0), 0))}
          icon={CheckCircle2}
        />
      </div>

      <div className="space-y-4">
        {(ewayBills || []).map((ewb) => (
          <Card key={ewb.ewayBillNumber} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-surface-border pb-4 mb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold text-navy-900 font-tabular">EWB #{ewb.ewayBillNumber}</h3>
                  <StatusBadge status={ewb.status || 'Active'} />
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-100 font-semibold text-navy-900">
                    {ewb.transportMode} • {ewb.distanceKm} km
                  </span>
                </div>
                <p className="text-xs text-ink-secondary mt-1">
                  Generated: {ewb.generatedAt} • Valid Upto: <strong>{ewb.validUpto}</strong> • Vehicle: <strong>{ewb.vehicleNumber}</strong>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => documentService.downloadPdf('eway_bill', ewb, `EWB-${ewb.ewayBillNumber}`)}
                >
                  <Download className="w-3.5 h-3.5" /> E-Way Summary PDF
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => downloadDispatchAck(ewb)}
                >
                  <Download className="w-3.5 h-3.5" /> Delivery Acknowledgement PDF
                </Button>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-surface-border">
                <div className="text-[11px] uppercase font-bold text-ink-secondary mb-1">1. Supplier & Dispatch From</div>
                <div className="font-semibold text-navy-900">{ewb.supplierName}</div>
                <div className="text-ink-secondary">GSTIN: {ewb.supplierGstin}</div>
                <div className="text-ink-secondary mt-1">{ewb.dispatchLocation}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-surface-border">
                <div className="text-[11px] uppercase font-bold text-ink-secondary mb-1">2. Recipient & Ship To</div>
                <div className="font-semibold text-navy-900">{ewb.dealerName}</div>
                <div className="text-ink-secondary">GSTIN: {ewb.dealerGstin}</div>
                <div className="text-ink-secondary mt-1">{ewb.deliveryLocation}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-surface-border">
                <div className="text-[11px] uppercase font-bold text-ink-secondary mb-1">3. Consignment & Value</div>
                <div className="font-semibold text-navy-900">Invoice: {ewb.invoiceNumber}</div>
                <div className="text-ink-secondary">{ewb.goodsDescription}</div>
                <div className="text-ink-secondary">Qty: {ewb.quantityLabel} • HSN: {ewb.hsn}</div>
                <div className="font-bold text-emerald-700 mt-1 font-tabular">Total Inv: {formatINR(ewb.totalInvoiceValue)}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Link Official E-Way Bill to Tax Invoice & Vehicle"
        subtitle="Record official 12-digit GST E-Way Bill number and upload PDF copy."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-navy-900 mb-1">12-Digit E-Way Bill No. *</label>
              <input
                required
                value={form.ewayBillNumber}
                onChange={(e) => setForm({ ...form, ewayBillNumber: e.target.value })}
                placeholder="e.g. 132658806234"
                className="w-full px-3 py-2 rounded-lg border border-surface-border font-tabular"
              />
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Linked Tax Invoice *</label>
              <select
                value={form.invoiceNumber}
                onChange={(e) => handleInvoiceChange(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              >
                {invoices.map((i) => (
                  <option key={i.invoiceNumber} value={i.invoiceNumber}>
                    {i.invoiceNumber} ({i.distributorName})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Valid Upto</label>
              <input
                type="date"
                value={form.validUpto}
                onChange={(e) => setForm({ ...form, validUpto: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Vehicle Reg Number *</label>
              <input
                required
                value={form.vehicleNumber}
                onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value.toUpperCase() })}
                placeholder="TN10CE6727"
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Approx Distance (km)</label>
              <input
                type="number"
                value={form.distanceKm}
                onChange={(e) => setForm({ ...form, distanceKm: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border font-tabular"
              />
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Official EWB PDF File</label>
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setForm({ ...form, attachedPdfName: e.target.files?.[0]?.name || '' })}
                className="w-full text-xs text-ink-secondary"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Dispatch From</label>
              <input
                value={form.dispatchLocation}
                onChange={(e) => setForm({ ...form, dispatchLocation: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Ship To Address</label>
              <input
                value={form.deliveryLocation}
                onChange={(e) => setForm({ ...form, deliveryLocation: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save & Link E-Way Bill
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
