import { db, logAudit } from '../data/db.js';
import { generateRefId } from '../utils/idGenerator.js';

export const initiatePayment = (req, res) => {
  const { poId, method = 'UPI', referenceNumber, proofUrl = null } = req.body;
  const po = db.purchaseOrders.find((p) => p.id === poId);
  if (!po) return res.status(404).json({ success: false, message: 'Purchase Order not found' });

  const payment = {
    id: generateRefId('PAY'),
    poId: po.id,
    distributorId: po.distributorId,
    amount: po.grandTotal,
    method,
    referenceNumber: referenceNumber || `TXN-${Date.now()}`,
    proofUrl,
    gatewayStatus: 'SUCCESS',          // Simulated gateway capture
    accountsStatus: 'PENDING_REVIEW',  // Dual-status: requires Accounts Dept. approval
    rejectionReason: null,
    createdAt: new Date().toISOString(),
  };

  po.paymentStatus = 'PAID_GATEWAY';
  po.accountsApproval = 'PENDING_REVIEW';
  db.payments.unshift(payment);
  logAudit(req.user, 'PAYMENT_SUBMITTED', 'PAYMENT', payment.id, { poId, amount: payment.amount });

  return res.status(201).json({ success: true, data: payment });
};

export const listPayments = (_req, res) => {
  res.json({ success: true, data: db.payments });
};

export const verifyPayment = (req, res) => {
  const { action, rejectionReason } = req.body;
  const payment = db.payments.find((p) => p.id === req.params.id);
  if (!payment) return res.status(404).json({ success: false, message: 'Payment record not found' });

  const po = db.purchaseOrders.find((p) => p.id === payment.poId);
  if (!po) return res.status(404).json({ success: false, message: 'Linked PO not found' });

  if (action === 'APPROVE') {
    payment.accountsStatus = 'APPROVED';
    payment.verifiedAt = new Date().toISOString();

    const invoice = {
      id: generateRefId('INV'),
      poId: po.id,
      paymentId: payment.id,
      distributorId: po.distributorId,
      distributorName: po.distributorName,
      items: po.items,
      subtotal: po.subtotal,
      discountAmount: po.discountAmount,
      gstRate: po.gstRate,
      gstAmount: po.gstAmount,
      grandTotal: po.grandTotal,
      issuedAt: new Date().toISOString(),
    };

    db.invoices.unshift(invoice);
    po.accountsApproval = 'APPROVED';
    po.status = 'ASSIGNED_TO_CNF';
    po.invoiceId = invoice.id;

    logAudit(req.user, 'PAYMENT_APPROVED_INVOICE_ISSUED', 'PAYMENT', payment.id, { invoiceId: invoice.id });
    return res.json({ success: true, data: { payment, invoice, po } });
  }

  if (action === 'REJECT') {
    if (!rejectionReason) {
      return res.status(400).json({ success: false, message: 'Mandatory rejection reason is required' });
    }
    payment.accountsStatus = 'REJECTED';
    payment.rejectionReason = rejectionReason;
    po.accountsApproval = 'REJECTED';
    po.status = 'PAYMENT_REJECTED';

    logAudit(req.user, 'PAYMENT_REJECTED', 'PAYMENT', payment.id, { rejectionReason });
    return res.json({ success: true, data: { payment, po } });
  }

  return res.status(400).json({ success: false, message: 'Action must be APPROVE or REJECT' });
};

export const listInvoices = (_req, res) => {
  res.json({ success: true, data: db.invoices });
};