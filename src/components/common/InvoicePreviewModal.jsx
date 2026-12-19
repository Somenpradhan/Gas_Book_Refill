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
              <h3 className="font-heading font-bold text-lg">{BRAND.name}</h3>
              <p className="text-xs text-slate-300 mt-0.5">{BRAND.hqAddress}</p>
              <p className="text-[11px] text-slate-400 mt-1">
                GSTIN: {BRAND.gstinDemo} • CIN: {BRAND.cinDemo}
              </p>
            </div>
          </div>
          <div className="sm:text-right">
            <span className="inline-block px-2.5 py-1 rounded bg-industrial-orange text-white text-xs font-bold uppercase tracking-wider">
              {invoice.invoiceType}
            </span>
            <p className="text-lg font-bold font-heading mt-1.5 tabular-nums">{invoice.invoiceNumber}</p>
            <p className="text-xs text-slate-300">Date: {formatDate(invoice.invoiceDate)}</p>
          </div>
        </div>

        {/* Party Details */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-surface-border bg-slate-50/50 text-xs">
          <div>
            <p className="font-bold uppercase tracking-wider text-ink-secondary mb-1.5">Billed To Distributor</p>
            <p className="font-bold text-sm text-navy-900">{invoice.distributorName}</p>
            <p className="text-ink-secondary mt-0.5">Distributor ID: {invoice.distributorId}</p>
            <p className="text-ink-secondary">GSTIN: {invoice.distributorGstin}</p>
            <p className="text-ink-primary mt-1 leading-relaxed">{invoice.billingAddress}</p>
          </div>
          <div>
            <p className="font-bold uppercase tracking-wider text-ink-secondary mb-1.5">Order & Settlement Details</p>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-ink-secondary">Purchase Order No:</span>
                <span className="font-semibold text-navy-900 tabular-nums">{invoice.poId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-secondary">Payment Transaction Ref:</span>
                <span className="font-semibold text-navy-900 tabular-nums">{invoice.paymentRef}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-ink-secondary">Payment Status:</span>
                <StatusBadge status={invoice.paymentStatus} />
              </div>
              <div className="pt-1">
                <span className="text-ink-secondary block">Delivery Location:</span>
                <span className="text-ink-primary">{invoice.deliveryAddress}</span>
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
                <th className="py-3 px-4 font-semibold text-right">Qty</th>
                <th className="py-3 px-4 font-semibold text-right">Ref Price</th>
                <th className="py-3 px-4 font-semibold text-right">Discount</th>
                <th className="py-3 px-4 font-semibold text-right">Net Unit</th>
                <th className="py-3 px-4 font-semibold text-right">Taxable Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoice.items.map((item, i) => (
                <tr key={i}>
                  <td className="py-3.5 px-4 font-medium text-navy-900">{item.description}</td>
                  <td className="py-3.5 px-4 tabular-nums text-ink-secondary">{item.hsn}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-semibold">{item.quantity}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums">{formatINR(item.referencePrice)}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums text-status-success">
                    -{formatINR(item.discount)}
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-semibold">{formatINR(item.unitPrice)}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-bold">{formatINR(item.taxableAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="p-6 border-t border-surface-border flex flex-col sm:flex-row justify-between gap-6">
          <div className="text-xs text-ink-secondary max-w-md space-y-2">
            <p className="font-semibold text-navy-900">Authorized Signatory: {invoice.signatory}</p>
            <p className="text-[11px] bg-amber-50 border border-amber-200 text-amber-900 rounded p-2.5">
              Illustrative Demo Invoice: Tax rates, GSTIN, and statutory figures are configurable demonstration values. Confirm statutory tax rules with your Accounts team before production filing.
            </p>
          </div>
          <div className="w-full sm:w-72 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-ink-secondary">Handling & Bottling Charges</span>
              <span className="font-medium tabular-nums">{formatINR(invoice.handlingCharges)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">{invoice.taxLabel}</span>
              <span className="font-medium tabular-nums">{formatINR(invoice.taxAmount)}</span>
            </div>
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

