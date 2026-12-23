import { env } from '../config/env.js';

// Empty cylinder bulk tiers matching the frontend spec: 1–49, 50–99, 100–199, 200–499, 500+
export const getEmptyCylinderUnitPrice = (quantity, basePrice = 1650) => {
  if (quantity >= 500) return Math.round(basePrice * 0.85);
  if (quantity >= 200) return Math.round(basePrice * 0.88);
  if (quantity >= 100) return Math.round(basePrice * 0.92);
  if (quantity >= 50) return Math.round(basePrice * 0.96);
  return basePrice;
};

export const calculateOrderTotals = (items, discountRule = null) => {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  let discountAmount = 0;
  if (discountRule) {
    discountAmount =
      discountRule.type === 'PERCENTAGE'
        ? Math.round((subtotal * discountRule.value) / 100)
        : Math.min(subtotal, discountRule.value);
  }

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const gstAmount = Math.round((taxableAmount * env.gstRate) / 100);
  const grandTotal = taxableAmount + gstAmount;

  return { subtotal, discountAmount, taxableAmount, gstRate: env.gstRate, gstAmount, grandTotal };
};