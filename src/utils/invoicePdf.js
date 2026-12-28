import { documentService } from '../services/documentService';

export function downloadInvoicePdf(invoice) {
  documentService.downloadPdf('tax_invoice', invoice, invoice.invoiceNumber);
}
