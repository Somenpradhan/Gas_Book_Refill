import { db, logAudit } from '../data/db.js';

export const listProducts = (_req, res) => {
  res.json({ success: true, data: db.products });
};

export const listWarehouses = (_req, res) => {
  res.json({ success: true, data: db.warehouses });
};

export const getDealerInventory = (req, res) => {
  const dealerId = req.params.dealerId || req.user?.dealerId || 'DLR-OD-01';
  res.json({ success: true, data: db.dealerInventory[dealerId] || {} });
};

export const adjustWarehouseStock = (req, res) => {
  const { warehouseId, productId, delta } = req.body;
  const wh = db.warehouses.find((w) => w.id === warehouseId);
  if (!wh) return res.status(404).json({ success: false, message: 'Warehouse not found' });

  wh.stock[productId] = (wh.stock[productId] || 0) + Number(delta);
  logAudit(req.user, 'STOCK_ADJUSTED', 'WAREHOUSE', warehouseId, { productId, delta });
  res.json({ success: true, data: wh });
};