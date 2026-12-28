import React, { useMemo, useState } from 'react';
import { Download, Eye, FilePlus2, Plus, ReceiptText } from 'lucide-react';
import { ROLES } from '../../config/brand';
import { useAppStore } from '../../store/useAppStore';
import { formatDate, formatINR } from '../../utils/formatters';
import { downloadInvoicePdf } from '../../utils/invoicePdf';
import { DataTable } from '../../components/tables/DataTable';
import { Button, Card, Modal, PageHeader, StatusBadge } from '../../components/ui/Primitives';
import { InvoicePreviewModal } from '../../components/common/InvoicePreviewModal';
import { useToast } from '../../components/ui/ToastProvider';

export function InvoicesModule() {
  const {
    invoices,
    creditDebitNotes,
    dealers,
    distributors,
    purchaseOrders,
    currentUser,
    issueCustomInvoice,
    createCreditDebitNote,
  } = useAppStore();
  const toast = useToast();
  const [typeFilter, setTypeFilter] = useState('All');
  const [previewInvoice, setPreviewInvoice] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);

  const canIssue = [ROLES.SUPER_ADMIN, ROLES.ACCOUNTS].includes(currentUser?.role);

  const [invForm, setInvForm] = useState({
    invoiceType: 'Commercial LPG Invoice',
    distributorName: dealers?.[0]?.name || 'MURUGA GAS AGENCIES',
    distributorGstin: dealers?.[0]?.gstin || '',
    billingAddress: dealers?.[0]?.address || '',
    placeOfSupply: '33-Tamil Nadu',
    poId: 'MGA-PO-44',
    vehicleNumber: 'TN09DK5197',
    isInterstate: true,
    description: 'LPG Commercial / Refilled Cylinder Pack',
    hsn: '27111900',
    quantity: 1228.8,
    unit: 'KGS',
    unitPrice: 116.69,
    gstRate: 18,
    paymentStatus: 'Pending Settlement',
  });

  const [noteForm, setNoteForm] = useState({
    noteType: 'Credit Note',
    invoiceNumber: invoices?.[0]?.invoiceNumber || '',
    dealerName: invoices?.[0]?.distributorName || '',
    amount: 2500,
    reason: 'Short weight / valve defect adjustment approved by Accounts.',
  });

  const scopedInvoices = useMemo(() => {
    let list = invoices;
    if (currentUser?.role === ROLES.DISTRIBUTOR) {
      list = list.filter((i) => i.distributorId === currentUser.entityId);
    } else if (currentUser?.role === ROLES.DEALER) {
      list = list.filter(
        (i) =>
          i.distributorId === currentUser.entityId ||
          purchaseOrders.some((p) => p.id === i.poId && p.assignedDealerId === currentUser.entityId)
      );
    }
    if (typeFilter !== 'All') {
      list = list.filter((i) => i.invoiceType === typeFilter);
    }
    return list;
  }, [invoices, purchaseOrders, currentUser, typeFilter]);

  const columns = useMemo(
    () => [
      {
        accessorKey: 'invoiceNumber',
        header: 'Invoice No.',
        cell: (info) => <span className="font-mono font-bold text-navy-900">{info.getValue()}</span>,
      },
      {
        accessorKey: 'invoiceType',
        header: 'Invoice Category',
      },
      {
        accessorKey: 'poId',
        header: 'PO Reference',
        cell: (info) => <span className="font-mono text-xs">{info.getValue()}</span>,
      },
      {
        accessorKey: 'distributorName',
        header: 'Distributor',
      },
      {
        accessorKey: 'invoiceDate',
        header: 'Date',
        cell: (info) => <span className="text-xs text-ink-secondary">{formatDate(info.getValue())}</span>,
      },
      {
        accessorKey: 'grandTotal',
        header: 'Grand Total',
        cell: (info) => <span className="font-bold tabular-nums">{formatINR(info.getValue())}</span>,
      },
      {
        accessorKey: 'paymentStatus',
        header: 'Status',
        cell: (info) => <StatusBadge status={info.getValue()} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <Button variant="secondary" size="sm" onClick={() => setPreviewInvoice(row.original)}>
              <Eye className="w-3.5 h-3.5" /> Preview
            </Button>
            <Button variant="primary" size="sm" onClick={() => downloadInvoicePdf(row.original)}>
              <Download className="w-3.5 h-3.5" /> PDF
            </Button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoice & Billing Center"
        subtitle="Preview, print, and download generated Domestic LPG, Commercial LPG, and Empty Cylinder GST Tax Invoices."
        actions={
          canIssue && (
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setNoteOpen(true)}>
                <ReceiptText className="w-4 h-4" /> Credit / Debit Note
              </Button>
              <Button variant="primary" onClick={() => setCreateOpen(true)}>
                <Plus className="w-4 h-4" /> Generate Tax Invoice
              </Button>
            </div>
          )
        }
      />

      <Card className="p-5">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {['All', 'Domestic LPG Invoice', 'Commercial LPG Invoice', 'Empty Cylinder Invoice'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                typeFilter === t
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-ink-secondary border-surface-border hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <DataTable
          data={scopedInvoices}
          columns={columns}
          searchPlaceholder="Search by invoice no, PO reference, or distributor..."
          exportFilename="bharat-fuel-invoices.csv"
          exportMapper={(inv) => ({
            InvoiceNumber: inv.invoiceNumber,
            Category: inv.invoiceType,
            PO: inv.poId,
            Distributor: inv.distributorName,
            Date: inv.invoiceDate,
            GrandTotal: inv.grandTotal,
            PaymentRef: inv.paymentRef,
            Status: inv.paymentStatus,
          })}
          emptyTitle="No invoices found"
          emptyDescription="Invoices are generated automatically once Accounts approves a purchase order payment."
        />
      </Card>

      <InvoicePreviewModal
        invoice={previewInvoice}
        open={Boolean(previewInvoice)}
        onClose={() => setPreviewInvoice(null)}
      />

      {(creditDebitNotes || []).length > 0 && (
        <Card className="p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-3">Authorized Credit &amp; Debit Notes</h3>
          <div className="space-y-2 text-xs">
            {creditDebitNotes.map((n) => (
              <div key={n.id} className="p-3 rounded-lg border border-surface-border flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-mono font-bold text-navy-900">{n.noteNumber}</span> ({n.noteType}) • Inv: {n.invoiceNumber} • {n.dealerName}
                  <div className="text-ink-secondary">{n.reason}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-navy-900 tabular-nums">{formatINR(n.amount)}</div>
                  <div className="text-ink-secondary">By {n.authorizedBy} ({n.date})</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Generate Custom Tax Invoice Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Generate GST Tax Invoice (Accounts)"
        subtitle="Generates an internal Tax Invoice with configurable GST rate & CGST/SGST or IGST split. Official IRN requires IRP authorization."
        size="lg"
      >
        <form
          className="space-y-3 text-xs"
          onSubmit={(e) => {
            e.preventDefault();
            const created = issueCustomInvoice({
              ...invForm,
              items: [
                {
                  description: invForm.description,
                  hsn: invForm.hsn,
                  quantity: Number(invForm.quantity),
                  unit: invForm.unit,
                  unitPrice: Number(invForm.unitPrice),
                  gstRate: Number(invForm.gstRate),
                },
              ],
            });
            toast.success(`Issued ${created.invoiceNumber}`, `Grand Total: ${formatINR(created.grandTotal)}`);
            setCreateOpen(false);
          }}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold mb-1">Party Name *</label>
              <input
                required
                value={invForm.distributorName}
                onChange={(e) => setInvForm({ ...invForm, distributorName: e.target.value })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Party GSTIN</label>
              <input
                value={invForm.distributorGstin}
                onChange={(e) => setInvForm({ ...invForm, distributorGstin: e.target.value })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Invoice Type</label>
              <select
                value={invForm.invoiceType}
                onChange={(e) => setInvForm({ ...invForm, invoiceType: e.target.value })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              >
                <option value="Domestic LPG Invoice">Domestic LPG Invoice</option>
                <option value="Commercial LPG Invoice">Commercial LPG Invoice</option>
                <option value="Empty Cylinder Invoice">Empty Cylinder Invoice</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold mb-1">Related PO</label>
              <input
                value={invForm.poId}
                onChange={(e) => setInvForm({ ...invForm, poId: e.target.value })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Vehicle No.</label>
              <input
                value={invForm.vehicleNumber}
                onChange={(e) => setInvForm({ ...invForm, vehicleNumber: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Place of Supply</label>
              <input
                value={invForm.placeOfSupply}
                onChange={(e) => setInvForm({ ...invForm, placeOfSupply: e.target.value })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Tax Regime</label>
              <select
                value={invForm.isInterstate ? 'IGST' : 'CGST_SGST'}
                onChange={(e) => setInvForm({ ...invForm, isInterstate: e.target.value === 'IGST' })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              >
                <option value="IGST">Interstate (IGST)</option>
                <option value="CGST_SGST">Intrastate (CGST + SGST)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1">Billing / Delivery Address *</label>
            <input
              required
              value={invForm.billingAddress}
              onChange={(e) => setInvForm({ ...invForm, billingAddress: e.target.value })}
              className="w-full px-3 py-2 border border-surface-border rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">Product Description *</label>
              <input
                required
                value={invForm.description}
                onChange={(e) => setInvForm({ ...invForm, description: e.target.value })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">HSN</label>
              <input
                value={invForm.hsn}
                onChange={(e) => setInvForm({ ...invForm, hsn: e.target.value })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Qty</label>
              <input
                type="number"
                step="0.01"
                required
                value={invForm.quantity}
                onChange={(e) => setInvForm({ ...invForm, quantity: e.target.value })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Unit</label>
              <input
                value={invForm.unit}
                onChange={(e) => setInvForm({ ...invForm, unit: e.target.value })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold mb-1">Unit Price (₹)</label>
              <input
                type="number"
                step="0.01"
                required
                value={invForm.unitPrice}
                onChange={(e) => setInvForm({ ...invForm, unitPrice: e.target.value })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Configurable GST %</label>
              <input
                type="number"
                step="0.1"
                required
                value={invForm.gstRate}
                onChange={(e) => setInvForm({ ...invForm, gstRate: e.target.value })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">Estimated Total</label>
              <div className="px-3 py-2 rounded-lg bg-slate-50 border border-surface-border font-bold text-navy-900 tabular-nums">
                {formatINR(
                  Math.round(
                    Number(invForm.quantity || 0) *
                      Number(invForm.unitPrice || 0) *
                      (1 + Number(invForm.gstRate || 0) / 100)
                  )
                )}
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">
              <FilePlus2 className="w-4 h-4" /> Issue Tax Invoice
            </Button>
          </div>
        </form>
      </Modal>

      {/* Credit / Debit Note Modal */}
      <Modal
        open={noteOpen}
        onClose={() => setNoteOpen(false)}
        title="Issue Credit / Debit Note"
        subtitle="Authorized accounting adjustment linked to an existing Tax Invoice."
        size="md"
      >
        <form
          className="space-y-3 text-xs"
          onSubmit={(e) => {
            e.preventDefault();
            const n = createCreditDebitNote(noteForm);
            toast.success(`Issued ${n.noteNumber}`, `${n.noteType} for ${n.invoiceNumber} logged.`);
            setNoteOpen(false);
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold mb-1">Note Type</label>
              <select
                value={noteForm.noteType}
                onChange={(e) => setNoteForm({ ...noteForm, noteType: e.target.value })}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              >
                <option value="Credit Note">Credit Note</option>
                <option value="Debit Note">Debit Note</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Linked Invoice</label>
              <select
                value={noteForm.invoiceNumber}
                onChange={(e) => {
                  const inv = invoices.find((i) => i.invoiceNumber === e.target.value);
                  setNoteForm({
                    ...noteForm,
                    invoiceNumber: e.target.value,
                    dealerName: inv?.distributorName || '',
                  });
                }}
                className="w-full px-3 py-2 border border-surface-border rounded-lg"
              >
                {invoices.map((i) => (
                  <option key={i.invoiceNumber} value={i.invoiceNumber}>
                    {i.invoiceNumber} — {i.distributorName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block font-semibold mb-1">Adjustment Amount (₹)</label>
            <input
              type="number"
              required
              min={1}
              value={noteForm.amount}
              onChange={(e) => setNoteForm({ ...noteForm, amount: e.target.value })}
              className="w-full px-3 py-2 border border-surface-border rounded-lg"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">Reason / Audit Justification *</label>
            <textarea
              required
              rows={2}
              value={noteForm.reason}
              onChange={(e) => setNoteForm({ ...noteForm, reason: e.target.value })}
              className="w-full px-3 py-2 border border-surface-border rounded-lg"
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setNoteOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Issue Note</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

