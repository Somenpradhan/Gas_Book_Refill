import { db, logAudit } from '../data/db.js';
import { generateRefId } from '../utils/idGenerator.js';
import { calculateOrderTotals, getEmptyCylinderUnitPrice } from '../utils/pricing.js';

export const createPurchaseOrder = (req, res) => {
  const { items = [], discountRuleId = null, notes = '' } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'At least one order item is required' });
  }

  const stateCode = req.user.state || 'OD';
  const rateCard = db.statePricing.find((s) => s.stateCode === stateCode) || db.statePricing[0];

  // Lock historical rate snapshot at order creation time
  const snapshotItems = items.map((item) => {
    const product = db.products.find((p) => p.id === item.productId);
    if (!product) {
      throw Object.assign(new Error(`Invalid productId: ${item.productId}`), { statusCode: 400 });
    }
    const qty = Number(item.quantity);
    let unitPrice = rateCard.domestic14kg;
    if (product.category === 'COMMERCIAL') unitPrice = rateCard.commercial19kg;
    if (product.category === 'EMPTY') unitPrice = getEmptyCylinderUnitPrice(qty, rateCard.emptyCylinderBase);

    return {
      productId: product.id,
      productName: product.name,
      category: product.category,
      quantity: qty,
      unitPrice,
      lineTotal: unitPrice * qty,
    };
  });

  const discountRule = discountRuleId ? db.discountRules.find((d) => d.id === discountRuleId && d.active) : null;
  const totals = calculateOrderTotals(snapshotItems, discountRule);

  const po = {
    id: generateRefId('PO', stateCode),
    distributorId: req.user.distributorId || req.user.id,
    distributorName: req.user.name,
    stateCode,
    items: snapshotItems,
    pricingSnapshotDate: new Date().toISOString(),
    ...totals,
    notes,
    status: 'PENDING_PAYMENT',
    paymentStatus: 'UNPAID',
    accountsApproval: 'PENDING',
    invoiceId: null,
    dispatchId: null,
    createdAt: new Date().toISOString(),
  };

  db.purchaseOrders.unshift(po);
  logAudit(req.user, 'PO_CREATED', 'PURCHASE_ORDER', po.id, { grandTotal: po.grandTotal });

  return res.status(201).json({ success: true, data: po });
};

export const listPurchaseOrders = (req, res) => {
  if (req.user.role === 'DISTRIBUTOR') {
    const own = db.purchaseOrders.filter((po) => po.distributorId === (req.user.distributorId || req.user.id));
    return res.json({ success: true, data: own });
  }
  return res.json({ success: true, data: db.purchaseOrders });
};

export const getPurchaseOrder = (req, res) => {
  const po = db.purchaseOrders.find((p) => p.id === req.params.id);
  if (!po) return res.status(404).json({ success: false, message: 'Purchase Order not found' });
  return res.json({ success: true, data: po });
};