import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BRAND } from '../config/brand';
import { numberToIndianWords } from '../utils/formatters';

function inrPdf(val, decimals = 2) {
  const num = Number(val || 0);
  return `INR ${num.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function drawDocumentHeader(doc, { docTitle, docNumber, docDate, supplierName, supplierAddress, supplierGstin, badgeColor = [234, 88, 12] }) {
  // Enterprise Navy Header Bar
  doc.setFillColor(16, 29, 48);
  doc.rect(0, 0, 595, 86, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(supplierName || 'TRINETRA PETROLEUM PVT. LTD. — BHARAT FUEL (FLAMEGO)', 36, 32);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const addrLines = doc.splitTextToSize(supplierAddress || BRAND.hqAddress, 340);
  doc.text(addrLines, 36, 47);
  doc.text(`GSTIN: ${supplierGstin || BRAND.gstinDemo}  |  Email: ${BRAND.altEmail}`, 36, 73);

  // Right Document Badge
  doc.setFillColor(...badgeColor);
  doc.roundedRect(395, 16, 165, 54, 4, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(String(docTitle || 'DOCUMENT').toUpperCase(), 477, 33, { align: 'center' });
  doc.setFontSize(10.5);
  doc.text(String(docNumber || '—'), 477, 49, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(`Date: ${docDate || '—'}`, 477, 63, { align: 'center' });
}

function drawDocumentFooter(doc, { notice, signatory }) {
  const pageH = doc.internal.pageSize.getHeight();
  doc.setDrawColor(226, 232, 240);
  doc.line(36, pageH - 72, 559, pageH - 72);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(23, 32, 51);
  doc.text('Authorized Signatory & Company Seal', 559, pageH - 56, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(signatory || 'For TRINETRA PETROLEUM PVT. LTD. (Bharat Fuel)', 559, pageH - 43, { align: 'right' });

  doc.setDrawColor(249, 115, 22);
  doc.line(36, pageH - 34, 559, pageH - 34);
  doc.setFontSize(7.2);
  const discLines = doc.splitTextToSize(
    notice ||
      'FLAMEGO / BHARAT FUEL ERP DOCUMENT: Operational & GST demonstration record. Statutory e-Invoice IRN / GST E-Way Bill numbers apply only when officially registered on NIC/GST portals.',
    523
  );
  doc.text(discLines, 36, pageH - 22);
}

/**
 * 1. GST Tax Invoice Template (Distributor, Dealer, or Client)
 * Styled after TRINETRA PETROLEUM PVT.LTD. - TPPL Tax Invoice layout (AP26-27/TPPL/19).
 */
export function taxInvoiceTemplate(invoice) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const recipientRole = invoice.recipientType || 'Distributor / Dealer';

  drawDocumentHeader(doc, {
    docTitle: invoice.invoiceType || 'TAX INVOICE',
    docNumber: invoice.invoiceNumber,
    docDate: invoice.invoiceDate,
    supplierName: invoice.supplierName || 'TRINETRA PETROLEUM PVT. LTD. - TPPL',
    supplierAddress: invoice.supplierAddress || BRAND.hqAddress,
    supplierGstin: invoice.supplierGstin || BRAND.gstinDemo,
  });

  // 4 Meta Boxes matching supplied Tax Invoice
  doc.setTextColor(23, 32, 51);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`BILL TO (${recipientRole.toUpperCase()}):`, 36, 108);
  doc.text('SHIP TO:', 215, 108);
  doc.text('TRANSPORT & DISPATCH:', 395, 108);

  doc.setFont('helvetica', 'bold');
  doc.text(invoice.distributorName || invoice.buyerName || '—', 36, 121);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const billLines = doc.splitTextToSize(invoice.billingAddress || '—', 165);
  doc.text(billLines, 36, 133);
  doc.text(`GSTIN: ${invoice.distributorGstin || invoice.buyerGstin || 'Unregistered / Consumer'}`, 36, 165);
  doc.text(`Place of Supply: ${invoice.placeOfSupply || invoice.state || '—'}`, 36, 177);

  const shipLines = doc.splitTextToSize(invoice.deliveryAddress || invoice.billingAddress || '—', 165);
  doc.text(shipLines, 215, 121);
  doc.text(`Account ID: ${invoice.distributorId || invoice.buyerId || '—'}`, 215, 165);

  doc.text(`PO Ref: ${invoice.poId || '—'}`, 395, 121);
  doc.text(`Vehicle: ${invoice.vehicleNumber || '—'}`, 395, 133);
  doc.text(`E-Way Bill: ${invoice.ewayBillNumber || 'N/A'}`, 395, 145);
  doc.text(`Payment Ref: ${invoice.paymentRef || '—'}`, 395, 157);
  doc.text(`Status: ${invoice.paymentStatus || 'Paid'}`, 395, 169);

  // Item Table
  const rows = (invoice.items || []).map((item, idx) => {
    const unitLabel = item.unit || 'CYL';
    const rate = item.unitPrice ?? item.referencePrice ?? 0;
    const taxRate = item.gstRate ?? invoice.gstPercent ?? 5;
    const taxAmt = item.taxAmount ?? Math.round(((item.taxableAmount || 0) * taxRate) / 100);
    const lineTotal = (item.taxableAmount || 0) + taxAmt;
    return [
      String(idx + 1),
      item.description,
      item.hsn || '27111900',
      `${item.quantity} ${unitLabel}`,
      inrPdf(rate, 2),
      inrPdf(item.taxableAmount, 2),
      `${taxRate}% (${inrPdf(taxAmt, 2)})`,
      inrPdf(lineTotal, 2),
    ];
  });

  autoTable(doc, {
    startY: 194,
    head: [['#', 'Item Description', 'HSN/SAC', 'Qty', 'Price/Unit', 'Taxable Amt', 'GST / IGST', 'Amount']],
    body: rows,
    theme: 'grid',
    headStyles: { fillColor: [16, 29, 48], textColor: 255, fontSize: 8 },
    styles: { fontSize: 8, cellPadding: 5 },
    columnStyles: {
      3: { halign: 'right' },
      4: { halign: 'right' },
      5: { halign: 'right' },
      6: { halign: 'right' },
      7: { halign: 'right' },
    },
  });

  const yAfterTable = doc.lastAutoTable.finalY + 14;

  // Tax Breakdown Table (Supports IGST vs CGST+SGST)
  const taxRows =
    invoice.taxBreakdown && invoice.taxBreakdown.length > 0
      ? invoice.taxBreakdown.map((t) => [t.type, inrPdf(t.taxableAmount, 2), `${t.rate}%`, inrPdf(t.taxAmount, 2)])
      : [[invoice.taxLabel || 'GST', inrPdf(invoice.taxableTotal || 0, 2), `${invoice.gstPercent || 5}%`, inrPdf(invoice.taxAmount || 0, 2)]];

  autoTable(doc, {
    startY: yAfterTable,
    margin: { right: 270 },
    head: [['Tax Type', 'Taxable Value', 'Rate', 'Tax Amount']],
    body: taxRows,
    theme: 'grid',
    headStyles: { fillColor: [51, 65, 85], textColor: 255, fontSize: 7.5 },
    styles: { fontSize: 7.5, cellPadding: 4 },
    columnStyles: { 1: { halign: 'right' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
  });

  // Right Totals Box
  const txX = 345;
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text('Handling / Transport:', txX, yAfterTable + 12);
  doc.text(inrPdf(invoice.handlingCharges || 0, 2), 559, yAfterTable + 12, { align: 'right' });

  doc.text('Total Tax:', txX, yAfterTable + 26);
  doc.text(inrPdf(invoice.taxAmount || 0, 2), 559, yAfterTable + 26, { align: 'right' });

  doc.text('Round Off:', txX, yAfterTable + 40);
  doc.text(inrPdf(invoice.roundOff || 0, 2), 559, yAfterTable + 40, { align: 'right' });

  doc.setDrawColor(203, 213, 225);
  doc.line(txX, yAfterTable + 47, 559, yAfterTable + 47);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('GRAND TOTAL:', txX, yAfterTable + 62);
  doc.text(inrPdf(invoice.grandTotal || 0, 2), 559, yAfterTable + 62, { align: 'right' });

  const bottomY = Math.max(doc.lastAutoTable.finalY + 18, yAfterTable + 82);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('Invoice Amount In Words:', 36, bottomY);
  doc.setFont('helvetica', 'normal');
  doc.text(invoice.amountInWords || numberToIndianWords(invoice.grandTotal), 36, bottomY + 13);

  doc.setFont('helvetica', 'bold');
  doc.text('Declaration:', 36, bottomY + 32);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  const decl = doc.splitTextToSize(
    invoice.declaration ||
      'We declare that this invoice shows the actual price of the goods described and that all particulars are true and correct. Domestic LPG cylinders are strictly for household use; Commercial LPG must be stored and utilized per statutory PESO & Government norms.',
    320
  );
  doc.text(decl, 36, bottomY + 44);

  if (invoice.irn) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text('Verified e-Invoice Details:', 36, bottomY + 86);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(`IRN: ${invoice.irn}`, 36, bottomY + 98);
    doc.text(`Ack No: ${invoice.ackNo || '—'}   |   Ack Dt: ${invoice.ackDate || invoice.invoiceDate}`, 36, bottomY + 110);
  }

  drawDocumentFooter(doc, {
    signatory: invoice.signatory,
    notice: invoice.irn
      ? 'Supplied Tax Invoice with e-Invoice IRN reference. Maintained in FlameGo Document Centre.'
      : 'Internally generated ERP Tax Invoice. Official NIC/GST IRN e-Invoice registration is required separately where legally applicable.',
  });
  return doc;
}

/**
 * 2. Purchase Order Template (styled after MGA-PO-44)
 */
export function purchaseOrderTemplate(po) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  drawDocumentHeader(doc, {
    docTitle: 'PURCHASE ORDER',
    docNumber: po.id,
    docDate: (po.createdAt || '').slice(0, 10),
    supplierName: po.buyerName || po.distributorName,
    supplierAddress: po.deliveryAddress,
    supplierGstin: po.buyerGstin || 'Buyer GSTIN on File',
    badgeColor: [16, 29, 48],
  });

  doc.setTextColor(23, 32, 51);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('PURCHASE FROM (SUPPLIER):', 36, 108);
  doc.text('ORDER & DELIVERY METADATA:', 330, 108);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(po.supplierName || 'TRINETRA PETROLEUM PVT. LTD. (Bharat Fuel)', 36, 122);
  doc.text(doc.splitTextToSize(po.supplierAddress || BRAND.hqAddress, 260), 36, 134);
  doc.text(`Plant / Depot: ${po.assignedCnfName || 'Chittoor / C&F Hub'}`, 36, 166);

  doc.text(`Status: ${po.status}`, 330, 122);
  doc.text(`Payment Terms: ${po.paymentTerms || po.paymentStatus || 'Advance / Online'}`, 330, 134);
  doc.text(`Vehicle No: ${po.vehicleNumber || 'Pending Assignment'}`, 330, 146);
  doc.text(`Refilling / Dispatch Date: ${po.refillingDate || 'Scheduled'}`, 330, 158);

  if (po.unitVerificationFlag) {
    doc.setFillColor(254, 243, 199);
    doc.rect(36, 180, 523, 24, 'F');
    doc.setTextColor(146, 64, 14);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.text(`VERIFICATION NOTICE: ${po.unitVerificationFlag}`, 44, 195);
    doc.setTextColor(23, 32, 51);
  }

  const qtyUnit = po.unit || 'CYL';
  autoTable(doc, {
    startY: po.unitVerificationFlag ? 214 : 186,
    head: [['#', 'Item / LPG Grade', 'Capacity', 'Qty', 'Unit', 'Rate/Unit', 'Tax & Charges', 'Total Amount']],
    body: [
      [
        '1',
        `${po.poType || 'Filled LPG'} — ${po.category}`,
        po.capacity,
        String(po.quantity),
        qtyUnit,
        inrPdf(po.finalUnitPrice, 2),
        inrPdf(po.chargesAndTaxes || 0, 2),
        inrPdf(po.totalAmount, 2),
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [16, 29, 48], textColor: 255, fontSize: 8 },
    styles: { fontSize: 8.5, cellPadding: 6 },
    columnStyles: { 3: { halign: 'right' }, 5: { halign: 'right' }, 6: { halign: 'right' }, 7: { halign: 'right' } },
  });

  const y = doc.lastAutoTable.finalY + 18;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`Amount in Words: ${numberToIndianWords(po.totalAmount)}`, 36, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`Notes: ${po.notes || 'Commercial cylinders for commercial use; Domestic for household use only.'}`, 36, y + 18);

  if (po.bankDetails) {
    doc.text(
      `Bank: ${po.bankDetails.bankName} | A/C: ${po.bankDetails.accountNo} | IFSC: ${po.bankDetails.ifsc} | Mode: ${po.bankDetails.mode}`,
      36,
      y + 34
    );
  }

  drawDocumentFooter(doc, {
    signatory: `${po.distributorName} — Authorized PO Signatory`,
    notice: 'NOTICE: A Purchase Order is an order commitment, NOT a Payment Receipt or GST Tax Invoice.',
  });
  return doc;
}

/**
 * 3. Payment Receipt Template (Strictly separate from Tax Invoice — only for Verified Payments!)
 */
export function paymentReceiptTemplate(receipt) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  drawDocumentHeader(doc, {
    docTitle: 'PAYMENT RECEIPT',
    docNumber: receipt.receiptNumber,
    docDate: receipt.receiptDate,
    supplierName: BRAND.name,
    supplierAddress: BRAND.hqAddress,
    supplierGstin: BRAND.gstinDemo,
    badgeColor: [22, 134, 92],
  });

  doc.setTextColor(23, 32, 51);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('RECEIVED WITH THANKS FROM:', 36, 114);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Party Name (${receipt.partyType || 'Dealer / Distributor'}): ${receipt.payerName}`, 36, 132);
  doc.text(`Address: ${receipt.payerAddress || 'On Record'}`, 36, 146);
  doc.text(`GSTIN: ${receipt.payerGstin || 'N/A (Consumer / Unregistered)'}`, 36, 160);

  autoTable(doc, {
    startY: 184,
    head: [['Receipt Field', 'Verified Transaction Detail']],
    body: [
      ['Receipt Number', receipt.receiptNumber],
      ['Receipt Date', receipt.receiptDate],
      ['Amount Received', inrPdf(receipt.amountReceived, 2)],
      ['Amount in Words', numberToIndianWords(receipt.amountReceived)],
      ['Payment Method', receipt.paymentMethod],
      ['Bank Transaction ID / UTR', receipt.transactionRef],
      ['Related Purchase Order / Booking', receipt.poId || receipt.bookingId || '—'],
      ['Related Tax Invoice', receipt.invoiceNumber || 'Pending / Separate Invoice'],
      ['Verified & Received By', receipt.receivedBy || 'Accounts Manager (Verified)'],
      ['Verification Status', 'VERIFIED BY ACCOUNTS'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [22, 134, 92], textColor: 255, fontSize: 9 },
    styles: { fontSize: 9, cellPadding: 7 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 200 } },
  });

  drawDocumentFooter(doc, {
    signatory: `${receipt.receivedBy || 'Accounts Officer'} — Verified Receipt`,
    notice: 'OFFICIAL RECEIPT: Issued strictly after Accounts verification. This Payment Receipt is separate from the GST Tax Invoice.',
  });
  return doc;
}

/**
 * 4. E-Way Bill Reference Sheet (never fabricates official NIC GST E-Way Bill)
 */
export function eWayBillDocumentTemplate(ewb) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  drawDocumentHeader(doc, {
    docTitle: 'E-WAY BILL RECORD',
    docNumber: ewb.ewayBillNumber,
    docDate: ewb.generatedAt,
    supplierName: ewb.supplierName || 'TRINETRA PETROLEUM PRIVATE LIMITED',
    supplierAddress: ewb.dispatchLocation,
    supplierGstin: ewb.supplierGstin || '37AAHCT7780J1ZN',
    badgeColor: [29, 78, 216],
  });

  autoTable(doc, {
    startY: 112,
    head: [['1. E-Way Bill & Transport Field', 'Recorded Value']],
    body: [
      ['E-Way Bill Number', ewb.ewayBillNumber],
      ['Generated Date / Valid Upto', `${ewb.generatedAt}  →  ${ewb.validUpto}`],
      ['Related Tax Invoice / PO', `${ewb.invoiceNumber || '—'}  (PO: ${ewb.poId || '—'})`],
      ['Supplier GSTIN & Dispatch From', `${ewb.supplierGstin} — ${ewb.dispatchLocation}`],
      ['Dealer / Buyer GSTIN & Ship To', `${ewb.dealerGstin} — ${ewb.deliveryLocation}`],
      ['Vehicle Registration No.', ewb.vehicleNumber],
      ['Transportation Mode & Distance', `${ewb.transportMode || 'Road'} • ${ewb.distanceKm} km`],
      ['Goods Description & HSN', `${ewb.goodsDescription} (HSN: ${ewb.hsn || '27111900'})`],
      ['Total Quantity', `${ewb.quantityLabel || ewb.quantity}`],
      ['Taxable Value / Tax / Total Inv.', `${inrPdf(ewb.taxableValue, 2)} | Tax: ${inrPdf(ewb.taxAmount, 2)} | Inv Total: ${inrPdf(ewb.totalInvoiceValue, 2)}`],
      ['Document Attachment', ewb.attachedPdfName || 'No external PDF attached'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [29, 78, 216], textColor: 255, fontSize: 9 },
    styles: { fontSize: 8.5, cellPadding: 6 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 195 } },
  });

  drawDocumentFooter(doc, {
    signatory: 'Dispatch & Compliance Desk — TRINETRA PETROLEUM PVT. LTD.',
    notice: 'STATUTORY NOTE: E-Way Bill numbers must originate from the official GST E-Way Bill portal or authorized GSP API integration. Always retain the attached official EWB PDF.',
  });
  return doc;
}

/**
 * 5. Plant, Dispatch, Challan, Acknowledgement & Complaint/Exchange Operational PDFs
 */
export function operationalDocumentTemplate(docMeta) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  drawDocumentHeader(doc, {
    docTitle: docMeta.title || docMeta.category || 'OPERATIONAL RECORD',
    docNumber: docMeta.docNumber,
    docDate: docMeta.date,
    supplierName: docMeta.plantName || BRAND.name,
    supplierAddress: docMeta.location || BRAND.hqAddress,
    supplierGstin: BRAND.gstinDemo,
    badgeColor: [16, 29, 48],
  });

  const detailRows = Object.entries(docMeta.fields || {}).map(([k, v]) => [k, String(v ?? '—')]);

  autoTable(doc, {
    startY: 112,
    head: [['Operational Field', 'Verified Record Details']],
    body: detailRows,
    theme: 'grid',
    headStyles: { fillColor: [16, 29, 48], textColor: 255, fontSize: 9 },
    styles: { fontSize: 9, cellPadding: 7 },
    columnStyles: { 0: { fontStyle: 'bold', cellWidth: 195 } },
  });

  if (docMeta.notes) {
    const y = doc.lastAutoTable.finalY + 18;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Remarks / Inspection Notes:', 36, y);
    doc.setFont('helvetica', 'normal');
    doc.text(doc.splitTextToSize(docMeta.notes, 520), 36, y + 14);
  }

  drawDocumentFooter(doc, {
    signatory: docMeta.signatory || `${docMeta.employeeName || 'Plant / Dispatch Officer'} — Authorized Signature`,
  });
  return doc;
}

/**
 * Unified Entry Point for Generating & Downloading any FlameGo ERP PDF
 */
export const documentService = {
  buildPdf(docType, payload) {
    if (docType === 'tax_invoice') return taxInvoiceTemplate(payload);
    if (docType === 'purchase_order') return purchaseOrderTemplate(payload);
    if (docType === 'payment_receipt') return paymentReceiptTemplate(payload);
    if (docType === 'eway_bill') return eWayBillDocumentTemplate(payload);
    return operationalDocumentTemplate(payload);
  },

  downloadPdf(docType, payload, filename) {
    const pdf = this.buildPdf(docType, payload);
    const safeName =
      (filename ||
        payload.invoiceNumber ||
        payload.receiptNumber ||
        payload.ewayBillNumber ||
        payload.docNumber ||
        payload.id ||
        'BharatFuel-Document') + '.pdf';
    pdf.save(safeName.replace(/[/\\:*?"<>|]/g, '-'));
  },
};

