import { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  FileCheck2,
  FileText,
  Filter,
  Printer,
  Search,
  Upload,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  Button,
  Card,
  EmptyState,
  MetricCard,
  Modal,
  PageHeader,
  StatusBadge,
} from '../../components/ui/Primitives';
import { formatINR } from '../../utils/formatters';
import { documentService } from '../../services/documentService';
import { BRAND } from '../../config/brand';

export const DOCUMENT_CATEGORIES = [
  'All',
  'Purchase Orders',
  'Payment Receipts',
  'Tax Invoices',
  'E-Way Bills',
  'Empty Cylinder Receiving Notes',
  'Refilling Reports',
  'Loading Sheets',
  'Delivery Challans',
  'Delivery Acknowledgements',
  'Complaint Reports',
  'Cylinder Exchange Notes',
];

export default function DocumentCentreModule({ roleScope = 'all' }) {
  const {
    currentUser,
    documents,
    purchaseOrders,
    paymentReceipts,
    invoices,
    ewayBills,
    refillingRecords,
    complaints,
    plantInventory,
    uploadDocumentEntry,
  } = useAppStore();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [toast, setToast] = useState('');

  const [uploadForm, setUploadForm] = useState({
    docCategory: 'Tax Invoices',
    docNumber: '',
    date: new Date().toISOString().slice(0, 10),
    dealerName: '',
    poId: '',
    invoiceNumber: '',
    receiptNumber: '',
    vehicleNumber: '',
    fileName: '',
  });

  const scopedDocs = useMemo(() => {
    let list = documents || [];
    if (roleScope === 'dealer' && currentUser?.entityId) {
      const entityName = (currentUser.entityName || '').toLowerCase();
      list = list.filter(
        (d) =>
          d.dealerName?.toLowerCase() === entityName ||
          purchaseOrders.some(
            (p) => p.id === d.poId && (p.assignedDealerId === currentUser.entityId || p.distributorId === currentUser.entityId)
          )
      );
    } else if (roleScope === 'distributor' && currentUser?.entityId) {
      const entityName = (currentUser.entityName || '').toLowerCase();
      list = list.filter(
        (d) =>
          d.dealerName?.toLowerCase() === entityName ||
          purchaseOrders.some((p) => p.id === d.poId && p.distributorId === currentUser.entityId)
      );
    }

    return list.filter((d) => {
      if (category !== 'All' && d.docCategory !== category) return false;
      if (fromDate && d.date < fromDate) return false;
      if (toDate && d.date > toDate) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = [
          d.docNumber,
          d.docCategory,
          d.dealerName,
          d.poId,
          d.invoiceNumber,
          d.receiptNumber,
          d.vehicleNumber,
          d.source,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [documents, roleScope, currentUser, purchaseOrders, category, fromDate, toDate, search]);

  const resolveTemplateRequest = (doc) => {
    const ref = doc.payloadRef || {};
    if (ref.kind === 'invoice') {
      const inv = invoices.find((i) => i.invoiceNumber === ref.id || i.invoiceNumber === doc.docNumber);
      if (inv) return { type: 'tax_invoice', payload: inv, filename: inv.invoiceNumber };
    }
    if (ref.kind === 'receipt') {
      const rcpt = (paymentReceipts || []).find((r) => r.receiptNumber === ref.id || r.receiptNumber === doc.docNumber);
      if (rcpt) return { type: 'payment_receipt', payload: rcpt, filename: rcpt.receiptNumber };
    }
    if (ref.kind === 'po') {
      const po = purchaseOrders.find((p) => p.id === ref.id || p.id === doc.docNumber);
      if (po) return { type: 'purchase_order', payload: po, filename: po.id };
    }
    if (ref.kind === 'eway') {
      const ewb = (ewayBills || []).find((e) => e.ewayBillNumber === ref.id || e.ewayBillNumber === doc.docNumber);
      if (ewb) return { type: 'eway_bill', payload: ewb, filename: `EWB-${ewb.ewayBillNumber}` };
    }
    if (ref.kind === 'complaint' || ref.kind === 'exchange') {
      const cmp = (complaints || []).find((c) => c.id === ref.id);
      if (cmp) {
        const isExchange = ref.kind === 'exchange';
        return {
          type: 'operational',
          filename: doc.docNumber,
          payload: {
            title: isExchange ? 'Cylinder Exchange Note' : 'Cylinder Complaint Inspection Report',
            docNumber: doc.docNumber,
            date: cmp.date,
            plantName: 'Chittoor Bottling Plant (TPPL)',
            location: cmp.dealerName,
            employeeName: cmp.assignedStaff,
            fields: {
              'Dealer / Party': cmp.dealerName,
              'Related PO / Ref': cmp.poId || 'Direct Complaint',
              'Linked Tax Invoice': cmp.invoiceNumber || 'N/A',
              'Vehicle Number': cmp.vehicleNumber || 'N/A',
              'Cylinder Capacity': cmp.capacity,
              'Complaint Category': cmp.category,
              'Reported Quantity': `${cmp.complaintQuantity} Cylinder(s)`,
              'Approved Exchange Qty': `${cmp.exchangeApprovedQty || 0} Cylinder(s)`,
              Status: cmp.status,
              Evidence: cmp.imageName || 'Field Verification Log',
            },
            notes: `${cmp.description}${cmp.resolutionNote ? `\nResolution: ${cmp.resolutionNote}` : ''}`,
          },
        };
      }
    }
    if (ref.kind === 'refill_ern' || ref.kind === 'refill_rfr' || ref.kind === 'refill_lds') {
      const rec = (refillingRecords || []).find((r) => r.id === ref.id);
      if (rec) {
        const titleMap = {
          refill_ern: 'Empty Cylinder Receiving Note',
          refill_rfr: 'LPG Refilling Batch Report',
          refill_lds: 'Plant Loading Preparation Sheet',
        };
        return {
          type: 'operational',
          filename: doc.docNumber,
          payload: {
            title: titleMap[ref.kind],
            docNumber: doc.docNumber,
            date: rec.date,
            plantName: rec.plantName,
            location: rec.dealerName,
            employeeName: rec.operatorName,
            fields: {
              'Dealer Name': rec.dealerName,
              'Purchase Order': rec.poId || 'Direct Plant Log',
              'Vehicle Registration': rec.vehicleNumber || 'N/A',
              'Cylinder Capacity': rec.capacity,
              'Empty Cylinders Received': `${rec.emptyReceived} Nos`,
              'Inspection Passed': `${rec.inspectedPassed} Nos`,
              'Rejected / Damaged': `${rec.rejectedDamaged} Nos`,
              'Refilled Quantity': `${rec.refilledQuantity} Nos`,
              'Batch Status': rec.status,
            },
            notes: rec.notes,
          },
        };
      }
    }
    if (ref.kind === 'challan') {
      const po = purchaseOrders.find((p) => p.id === ref.id);
      if (po) {
        return {
          type: 'operational',
          filename: doc.docNumber,
          payload: {
            title: 'Delivery Challan & Dispatch Advice',
            docNumber: doc.docNumber,
            date: doc.date,
            plantName: po.assignedCnfName,
            location: po.deliveryAddress,
            employeeName: po.driverName || 'Assigned Driver',
            fields: {
              'Purchase Order': po.id,
              'Party / Dealer': po.assignedDealerName || po.distributorName,
              'Vehicle Number': po.vehicleNumber || 'N/A',
              'Driver Name': po.driverName || 'N/A',
              'Cylinder Capacity': po.capacity,
              'Loaded Quantity': `${po.quantity} Cylinders`,
              'Current Status': po.status,
            },
            notes: po.notes || 'Standard C&F Dispatch Challan.',
          },
        };
      }
    }
    return {
      type: 'operational',
      filename: doc.docNumber || 'DOCUMENT',
      payload: {
        title: doc.docCategory || 'Document Reference',
        docNumber: doc.docNumber,
        date: doc.date,
        plantName: BRAND.parentCompany,
        location: doc.dealerName,
        employeeName: currentUser?.name || 'Authorized Officer',
        fields: {
          'Document Category': doc.docCategory,
          'Dealer / Party': doc.dealerName,
          'Related PO': doc.poId || '—',
          'Linked Tax Invoice': doc.invoiceNumber || '—',
          'Payment Receipt Ref': doc.receiptNumber || '—',
          'Vehicle Number': doc.vehicleNumber || '—',
          'Source Record': doc.source,
        },
        notes: 'Archived document entry in the Bharat Fuel Central Document Centre.',
      },
    };
  };

  const handleDownload = (doc) => {
    const req = resolveTemplateRequest(doc);
    documentService.downloadPdf(req.type, req.payload, req.filename);
    setToast(`Downloaded ${doc.docNumber}.pdf via unified document engine.`);
    setTimeout(() => setToast(''), 3500);
  };

  const handlePrint = (doc) => {
    const req = resolveTemplateRequest(doc);
    const pdf = documentService.buildPdf(req.type, req.payload);
    pdf.autoPrint?.();
    const url = pdf.output('bloburl');
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    if (!uploadForm.docNumber.trim() || !uploadForm.dealerName.trim()) return;
    uploadDocumentEntry({
      ...uploadForm,
      fileName: uploadForm.fileName || `${uploadForm.docNumber}.pdf`,
    });
    setToast(`Archived ${uploadForm.docCategory} ${uploadForm.docNumber} into Document Centre.`);
    setUploadOpen(false);
    setUploadForm({
      docCategory: 'Tax Invoices',
      docNumber: '',
      date: new Date().toISOString().slice(0, 10),
      dealerName: '',
      poId: '',
      invoiceNumber: '',
      receiptNumber: '',
      vehicleNumber: '',
      fileName: '',
    });
    setTimeout(() => setToast(''), 4000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Central Document Centre"
        subtitle="Unified archive for all 11 LPG business documents: Purchase Orders, Verified Payment Receipts, GST Tax Invoices, E-Way Bills, Plant Reports, Challans & Exchanges."
        actions={
          <Button variant="primary" onClick={() => setUploadOpen(true)}>
            <Upload className="w-4 h-4" />
            Upload External PDF / Record
          </Button>
        }
      />

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <FileCheck2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Indexed Documents" value={scopedDocs.length} icon={FileText} />
        <MetricCard
          title="Invoices & E-Way Bills"
          value={
            scopedDocs.filter(
              (d) => d.docCategory === 'Tax Invoices' || d.docCategory === 'E-Way Bills'
            ).length
          }
          icon={FileCheck2}
          accent
        />
        <MetricCard
          title="Verified Payment Receipts"
          value={scopedDocs.filter((d) => d.docCategory === 'Payment Receipts').length}
          icon={FileText}
        />
        <MetricCard
          title="Plant & Exchange Notes"
          value={
            scopedDocs.filter((d) =>
              [
                'Empty Cylinder Receiving Notes',
                'Refilling Reports',
                'Loading Sheets',
                'Complaint Reports',
                'Cylinder Exchange Notes',
              ].includes(d.docCategory)
            ).length
          }
          icon={Filter}
          accent
        />
      </div>

      <Card className="p-5">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by dealer, PO, invoice, receipt, vehicle TN10..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-surface-border bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 text-xs rounded-lg border border-surface-border bg-white"
          >
            {DOCUMENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            title="From Date"
            className="px-3 py-2 text-xs rounded-lg border border-surface-border bg-white"
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            title="To Date"
            className="px-3 py-2 text-xs rounded-lg border border-surface-border bg-white"
          />
        </div>

        <div className="p-3 mb-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900">
          <strong>Statutory Separation Rule:</strong> Purchase Orders, Verified Payment Receipts, GST Tax Invoices, and Official E-Way Bills remain strictly distinct documents. Unverified payments never issue a Payment Receipt.
        </div>

        {scopedDocs.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No documents matched your search"
            description="Adjust your document category, date window, or search terms (dealer, PO, invoice, receipt, or vehicle number)."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-surface-border text-ink-secondary uppercase tracking-wider text-[11px]">
                  <th className="pb-2.5 pr-3">Doc Number</th>
                  <th className="pb-2.5 pr-3">Category</th>
                  <th className="pb-2.5 pr-3">Date</th>
                  <th className="pb-2.5 pr-3">Dealer / Party</th>
                  <th className="pb-2.5 pr-3">Linked Refs (PO / Inv / Veh)</th>
                  <th className="pb-2.5 pr-3">Source</th>
                  <th className="pb-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {scopedDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 font-semibold text-navy-900 font-tabular">{doc.docNumber}</td>
                    <td className="py-3 pr-3">
                      <span className="inline-flex px-2 py-0.5 rounded-md bg-slate-100 text-navy-900 font-medium text-[11px]">
                        {doc.docCategory}
                      </span>
                    </td>
                    <td className="py-3 pr-3 font-tabular text-ink-secondary">{doc.date}</td>
                    <td className="py-3 pr-3 font-medium text-navy-900">{doc.dealerName}</td>
                    <td className="py-3 pr-3 text-[11px] text-ink-secondary space-y-0.5">
                      {doc.poId && <div>PO: <span className="font-semibold text-navy-900">{doc.poId}</span></div>}
                      {doc.invoiceNumber && <div>Inv: <span className="font-semibold text-navy-900">{doc.invoiceNumber}</span></div>}
                      {doc.receiptNumber && <div>Rcpt: <span className="font-semibold text-emerald-700">{doc.receiptNumber}</span></div>}
                      {doc.vehicleNumber && <div>Veh: <span className="font-semibold text-navy-900">{doc.vehicleNumber}</span></div>}
                    </td>
                    <td className="py-3 pr-3 text-[11px] text-ink-secondary max-w-[200px]">{doc.source}</td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button size="sm" variant="secondary" onClick={() => setPreviewDoc(doc)}>
                          <Eye className="w-3.5 h-3.5" /> View
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => handlePrint(doc)}>
                          <Printer className="w-3.5 h-3.5" /> Print
                        </Button>
                        <Button size="sm" variant="primary" onClick={() => handleDownload(doc)}>
                          <Download className="w-3.5 h-3.5" /> PDF
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc ? `${previewDoc.docCategory} — ${previewDoc.docNumber}` : ''}
        subtitle={previewDoc ? `Linked Record • ${previewDoc.source}` : ''}
        size="md"
        footer={
          previewDoc && (
            <>
              <Button variant="secondary" onClick={() => handlePrint(previewDoc)}>
                <Printer className="w-4 h-4" /> Print PDF
              </Button>
              <Button variant="primary" onClick={() => handleDownload(previewDoc)}>
                <Download className="w-4 h-4" /> Download PDF
              </Button>
            </>
          )
        }
      >
        {previewDoc && (() => {
          const req = resolveTemplateRequest(previewDoc);
          const p = req.payload;
          return (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-surface-border grid grid-cols-2 gap-3">
                <div>
                  <span className="text-ink-secondary block">Document Number</span>
                  <strong className="text-navy-900">{previewDoc.docNumber}</strong>
                </div>
                <div>
                  <span className="text-ink-secondary block">Document Date</span>
                  <strong className="text-navy-900 font-tabular">{previewDoc.date}</strong>
                </div>
                <div>
                  <span className="text-ink-secondary block">Dealer / Party</span>
                  <strong className="text-navy-900">{previewDoc.dealerName}</strong>
                </div>
                <div>
                  <span className="text-ink-secondary block">Related Refs</span>
                  <span className="text-navy-900">
                    {[previewDoc.poId, previewDoc.invoiceNumber, previewDoc.vehicleNumber].filter(Boolean).join(' • ') || 'Standalone'}
                  </span>
                </div>
              </div>

              {req.type === 'tax_invoice' && (
                <div className="p-4 rounded-xl border border-surface-border space-y-2">
                  <div className="flex justify-between">
                    <span className="text-ink-secondary">GSTIN: {p.distributorGstin}</span>
                    <StatusBadge status={p.paymentStatus} />
                  </div>
                  <div className="font-bold text-sm text-navy-900">Grand Total: {formatINR(p.grandTotal)}</div>
                  {p.irn && (
                    <div className="text-[11px] bg-emerald-50 border border-emerald-200 p-2 rounded-lg text-emerald-900 break-all">
                      <strong>e-Invoice IRN:</strong> {p.irn}
                    </div>
                  )}
                </div>
              )}

              {req.type === 'payment_receipt' && (
                <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-1.5">
                  <div className="font-bold text-emerald-900 text-sm">Verified Amount Received: {formatINR(p.amountReceived)}</div>
                  <div className="text-emerald-800">Method: {p.paymentMethod} • Ref: {p.transactionRef}</div>
                  <div className="text-emerald-800">Verified By: {p.receivedBy}</div>
                </div>
              )}

              {req.type === 'eway_bill' && (
                <div className="p-4 rounded-xl border border-surface-border space-y-1.5">
                  <div className="font-bold text-navy-900">E-Way Bill: {p.ewayBillNumber} ({p.distanceKm} km Road)</div>
                  <div className="text-ink-secondary">From: {p.dispatchLocation}</div>
                  <div className="text-ink-secondary">To: {p.deliveryLocation}</div>
                  <div className="font-semibold text-navy-900">Vehicle: {p.vehicleNumber} • Total Value: {formatINR(p.totalInvoiceValue)}</div>
                </div>
              )}

              {req.type === 'operational' && p.fields && (
                <div className="p-4 rounded-xl border border-surface-border space-y-1.5">
                  {Object.entries(p.fields).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 border-b border-slate-100 pb-1">
                      <span className="text-ink-secondary">{k}</span>
                      <span className="font-semibold text-navy-900 text-right">{String(v)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </Modal>

      {/* External Upload Modal */}
      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload External Document into Document Centre"
        subtitle="Attach statutory PDFs (Tax Invoices, E-Way Bills, POs, Receipts) linked to real transaction references."
        size="md"
      >
        <form onSubmit={handleUploadSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Document Category</label>
              <select
                value={uploadForm.docCategory}
                onChange={(e) => setUploadForm({ ...uploadForm, docCategory: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              >
                {DOCUMENT_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Document Number *</label>
              <input
                required
                value={uploadForm.docNumber}
                onChange={(e) => setUploadForm({ ...uploadForm, docNumber: e.target.value })}
                placeholder="e.g. AP26-27/TPPL/20"
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Dealer / Party Name *</label>
              <input
                required
                value={uploadForm.dealerName}
                onChange={(e) => setUploadForm({ ...uploadForm, dealerName: e.target.value })}
                placeholder="e.g. JAYJI BIZ"
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Document Date</label>
              <input
                type="date"
                value={uploadForm.date}
                onChange={(e) => setUploadForm({ ...uploadForm, date: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-navy-900 mb-1">PO Number</label>
              <input
                value={uploadForm.poId}
                onChange={(e) => setUploadForm({ ...uploadForm, poId: e.target.value })}
                placeholder="MGA-PO-44"
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Invoice Number</label>
              <input
                value={uploadForm.invoiceNumber}
                onChange={(e) => setUploadForm({ ...uploadForm, invoiceNumber: e.target.value })}
                placeholder="AP26-27/TPPL/19"
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Vehicle Number</label>
              <input
                value={uploadForm.vehicleNumber}
                onChange={(e) => setUploadForm({ ...uploadForm, vehicleNumber: e.target.value })}
                placeholder="TN10CE6727"
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-navy-900 mb-1">Attach PDF File</label>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={(e) =>
                setUploadForm({
                  ...uploadForm,
                  fileName: e.target.files?.[0]?.name || '',
                })
              }
              className="w-full text-xs text-ink-secondary"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Archive Document
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
