import { db, logAudit } from '../data/db.js';

export const getStatePricing = (_req, res) => {
  res.json({ success: true, data: db.statePricing });
};

export const updateStatePricing = (req, res) => {
  const stateCode = req.params.stateCode.toUpperCase();
  const entry = db.statePricing.find((s) => s.stateCode === stateCode);
  if (!entry) {
    return res.status(404).json({ success: false, message: 'State pricing record not found' });
  }

  const { domestic14kg, commercial19kg, emptyCylinderBase } = req.body;
  if (domestic14kg !== undefined) entry.domestic14kg = Number(domestic14kg);
  if (commercial19kg !== undefined) entry.commercial19kg = Number(commercial19kg);
  if (emptyCylinderBase !== undefined) entry.emptyCylinderBase = Number(emptyCylinderBase);
  entry.updatedAt = new Date().toISOString();

  // Existing Purchase Orders retain their locked rate snapshot.
  logAudit(req.user, 'PRICING_UPDATED', 'STATE_PRICING', stateCode, entry);
  return res.json({ success: true, data: entry });
};

export const getDiscountRules = (_req, res) => {
  res.json({ success: true, data: db.discountRules });
};

export const createDiscountRule = (req, res) => {
  const { name, type, value, active = true } = req.body;
  const rule = { id: `DISC-${Date.now()}`, name, type, value: Number(value), active };
  db.discountRules.push(rule);
  logAudit(req.user, 'DISCOUNT_RULE_CREATED', 'DISCOUNT_RULE', rule.id, rule);
  res.status(201).json({ success: true, data: rule });
};