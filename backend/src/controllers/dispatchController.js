import { db, logAudit } from '../data/db.js';
import { generateRefId } from '../utils/idGenerator.js';

export const createDispatch = (req, res) => {
  const { poId, dealerId = 'DLR-OD-01', vehicleNumber, driverName = 'Fleet Driver' } = req.body;
  const po = db.purchaseOrders.find((p) => p.id === poId);
  if (!po) return res.status(404).json({ success: false, message: 'Purchase Order not found' });
  if (po.status !== 'ASSIGNED_TO_CNF') {
    return res.status(400).json({ success: false, message: `PO cannot be dispatched from status ${po.status}` });
  }

  const wh = db.warehouses.find((w) => w.id === (req.user.warehouseId || 'WH-OD-01'));
  if (wh) {
    po.items.forEach((item) => {
      wh.stock[item.productId] = Math.max(0, (wh.stock[item.productId] || 0) - item.quantity);
    });
  }

  const dispatch = {
    id: generateRefId('DSP'),
    challanNumber: generateRefId('CHL'),
    poId: po.id,
    warehouseId: wh?.id || 'WH-OD-01',
    dealerId,
    vehicleNumber,
    driverName,
    items: po.items,
    status: 'IN_TRANSIT',
    dispatchedAt: new Date().toISOString(),
    deliveredAt: null,
  };

  db.dispatches.unshift(dispatch);
  po.dispatchId = dispatch.id;
  po.status = 'DISPATCHED';

  logAudit(req.user, 'ORDER_DISPATCHED', 'DISPATCH', dispatch.id, { poId, vehicleNumber, dealerId });
  return res.status(201).json({ success: true, data: dispatch });
};

export const listDispatches = (_req, res) => {
  res.json({ success: true, data: db.dispatches });
};

export const confirmPod = (req, res) => {
  const dispatch = db.dispatches.find((d) => d.id === req.params.id);
  if (!dispatch) return res.status(404).json({ success: false, message: 'Dispatch record not found' });

  dispatch.status = 'DELIVERED';
  dispatch.deliveredAt = new Date().toISOString();
  dispatch.podRemarks = req.body.remarks || 'Received in good condition';

  const inv = (db.dealerInventory[dispatch.dealerId] ||= {});
  dispatch.items.forEach((item) => {
    inv[item.productId] = (inv[item.productId] || 0) + item.quantity;
  });

  const po = db.purchaseOrders.find((p) => p.id === dispatch.poId);
  if (po) po.status = 'DELIVERED_CLOSED';

  logAudit(req.user, 'POD_CONFIRMED', 'DISPATCH', dispatch.id, { dealerId: dispatch.dealerId });
  return res.json({ success: true, data: { dispatch, dealerInventory: inv, po } });
};