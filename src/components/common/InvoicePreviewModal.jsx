import React from 'react';
import { Download, Printer, Flame } from 'lucide-react';
import { BRAND } from '../../config/brand';
import { formatDate, formatINR } from '../../utils/formatters';
import { downloadInvoicePdf } from '../../utils/invoicePdf';
import { Button, Modal, StatusBadge } from '../ui/Primitives';

export function InvoicePreviewModal({ invoice, open, onClose }) {
  if (!invoice) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Invoice Preview — ${invoice.invoiceNumber}`}
      subtitle={`${invoice.invoiceType} • PO Reference: ${invoice.poId}`}
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button variant="secondary" onClick={() => window.print()}>
            <Printer className="w-4 h-4" />
            Print Invoice
          </Button>
          <Button variant="accent" onClick={() => downloadInvoicePdf(invoice)}>
            <Download className="w-4 h-4" />
            Download PDF
          </Button>
        </>
      }
    >
      <div className="border border-surface-border rounded-lg overflow-hidden bg-white">
        {/* Header Banner */}
        <div className="bg-navy-900 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded bg-industrial-orange flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg">{invoice.supplierName || BRAND.name}</h3>
              <p className="text-xs text-slate-300 mt-0.5 max-w-lg">{invoice.supplierAddress || BRAND.hqAddress}</p>
              <p className="text-[11px] text-slate-400 mt-1">
                GSTIN: {invoice.supplierGstin || BRAND.gstinDemo} • CIN: {BRAND.cinDemo}
              </p>
            </div>
          </div>
          <div className="sm:text-right">
            <span className="inline-block px-2.5 py-1 rounded bg-industrial-orange text-white text-xs font-bold uppercase tracking-wider">
              Tax Invoice • {invoice.invoiceType}
            </span>
            <p className="text-lg font-bold font-heading mt-1.5 tabular-nums">{invoice.invoiceNumber}</p>
            <p className="text-xs text-slate-300">Date: {formatDate(invoice.invoiceDate)}</p>
          </div>
        </div>

        {/* Party Details */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-surface-border bg-slate-50/50 text-xs">
          <div className="space-y-1">
            <p className="font-bold uppercase tracking-wider text-ink-secondary mb-1.5">Bill To / Ship To Party</p>
            <p className="font-bold text-sm text-navy-900">{invoice.distributorName}</p>
            {invoice.distributorId && <p className="text-ink-secondary">Party ID: {invoice.distributorId}</p>}
            <p className="text-ink-secondary">GSTIN: {invoice.distributorGstin}</p>
            <p className="text-ink-primary mt-1 leading-relaxed">
              <strong>Bill To:</strong> {invoice.billingAddress}
            </p>
            <p className="text-ink-primary leading-relaxed">
              <strong>Ship To:</strong> {invoice.deliveryAddress}
            </p>
          </div>
          <div>
            <p className="font-bold uppercase tracking-wider text-ink-secondary mb-1.5">Transport, E-Way Bill &amp; Settlement</p>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-ink-secondary">Purchase Order No:</span>
                <span className="font-semibold text-navy-900 tabular-nums">{invoice.poId || '—'}</span>
              </div>
              {invoice.placeOfSupply && (
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Place of Supply:</span>
                  <span className="font-semibold text-navy-900">{invoice.placeOfSupply}</span>
                </div>
              )}
              {invoice.vehicleNumber && (
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Vehicle Number:</span>
                  <span className="font-mono font-semibold text-navy-900">{invoice.vehicleNumber}</span>
                </div>
              )}
              {invoice.ewayBillNumber && (
                <div className="flex justify-between">
                  <span className="text-ink-secondary">E-Way Bill No:</span>
                  <span className="font-mono font-semibold text-navy-900">{invoice.ewayBillNumber}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-ink-secondary">Payment Transaction Ref:</span>
                <span className="font-semibold text-navy-900 tabular-nums">{invoice.paymentRef}</span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-ink-secondary">Settlement Status:</span>
                <StatusBadge status={invoice.paymentStatus} />
              </div>
            </div>
          </div>
        </div>

        {/* Line items */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-surface-border text-ink-secondary uppercase tracking-wider">
                <th className="py-3 px-4 font-semibold">Item Description</th>
                <th className="py-3 px-4 font-semibold">HSN</th>
                <th className="py-3 px-4 font-semibold text-right">Qty / Unit</th>
                <th className="py-3 px-4 font-semibold text-right">Rate</th>
                <th className="py-3 px-4 font-semibold text-right">GST</th>
                <th className="py-3 px-4 font-semibold text-right">Taxable Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoice.items.map((item, i) => (
                <tr key={i}>
                  <td className="py-3.5 px-4 font-medium text-navy-900">{item.description}</td>
                  <td className="py-3.5 px-4 tabular-nums text-ink-secondary">{item.hsn}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-semibold">
                    {item.quantity} {item.unit || 'NOS'}
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums">{formatINR(item.unitPrice)}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums text-ink-secondary">
                    {item.gstRate ? `${item.gstRate}%` : 'As Applicable'}
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-bold">{formatINR(item.taxableAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="p-6 border-t border-surface-border flex flex-col sm:flex-row justify-between gap-6">
          <div className="text-xs text-ink-secondary max-w-md space-y-2">
            {invoice.amountInWords && (
              <p className="font-semibold text-navy-900">
                Amount in Words: <span className="font-normal">{invoice.amountInWords}</span>
              </p>
            )}
            <p className="font-semibold text-navy-900">Authorized Signatory: {invoice.signatory}</p>
            {invoice.irn ? (
              <div className="text-[11px] bg-emerald-50 border border-emerald-200 text-emerald-900 rounded p-2.5 break-all space-y-0.5">
                <div><strong>Verified e-Invoice IRN:</strong> {invoice.irn}</div>
                <div><strong>Ack. No / Date:</strong> {invoice.ackNo} • {invoice.ackDate}</div>
              </div>
            ) : (
              <p className="text-[11px] bg-amber-50 border border-amber-200 text-amber-900 rounded p-2.5">
                Internal System Tax Invoice: Not registered on the GST IRP portal (no IRN assigned). Tax rates and statutory fields must match your GST configuration before filing.
              </p>
            )}
            {invoice.operationalNote && (
              <p className="text-[11px] bg-blue-50 border border-blue-200 text-blue-900 rounded p-2.5">
                <strong>Operational Note:</strong> {invoice.operationalNote}
              </p>
            )}
          </div>
          <div className="w-full sm:w-80 space-y-2 text-xs">
            {Array.isArray(invoice.taxBreakdown) && invoice.taxBreakdown.length > 0 && (
              <div className="p-2.5 rounded-lg bg-slate-50 border border-surface-border space-y-1 mb-2">
                {invoice.taxBreakdown.map((tb, idx) => (
                  <div key={idx} className="flex justify-between text-[11px]">
                    <span className="text-ink-secondary">{tb.type} {tb.rate}% on {formatINR(tb.taxableAmount)}</span>
                    <span className="font-semibold tabular-nums text-navy-900">{formatINR(tb.taxAmount)}</span>
                  </div>
                ))}
              </div>
            )}
            {Number(invoice.handlingCharges || 0) > 0 && (
              <div className="flex justify-between">
                <span className="text-ink-secondary">Handling &amp; Bottling Charges</span>
                <span className="font-medium tabular-nums">{formatINR(invoice.handlingCharges)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-ink-secondary">{invoice.taxLabel}</span>
              <span className="font-medium tabular-nums">{formatINR(invoice.taxAmount)}</span>
            </div>
            {Number(invoice.roundOff || 0) !== 0 && (
              <div className="flex justify-between">
                <span className="text-ink-secondary">Round Off</span>
                <span className="font-medium tabular-nums">{invoice.roundOff > 0 ? `+${invoice.roundOff}` : invoice.roundOff}</span>
              </div>
            )}
            <div className="border-t border-surface-border pt-2 flex justify-between text-base font-bold text-navy-900">
              <span>Grand Total</span>
              <span className="tabular-nums">{formatINR(invoice.grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

