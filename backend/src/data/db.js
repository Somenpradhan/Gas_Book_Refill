import bcrypt from 'bcryptjs';

const hash = (pw) => bcrypt.hashSync(pw, 10);

export const db = {
  users: [
    { id: 'USR-ADMIN-1', name: 'Super Admin', email: 'admin@vanguardlpg.in', passwordHash: hash('admin123'), role: 'SUPER_ADMIN', state: 'OD' },
    { id: 'USR-DIST-1', distributorId: 'DIST-OD-2026-1001', name: 'Kalinga Gas Distributors', email: 'distributor@vanguardlpg.in', passwordHash: hash('dist123'), role: 'DISTRIBUTOR', state: 'OD' },
    { id: 'USR-ACC-1', name: 'Accounts Manager', email: 'accounts@vanguardlpg.in', passwordHash: hash('acc123'), role: 'ACCOUNTS', state: 'OD' },
    { id: 'USR-CNF-1', warehouseId: 'WH-OD-01', name: 'Cuttack C&F Depot', email: 'cnf@vanguardlpg.in', passwordHash: hash('cnf123'), role: 'CNF_AGENT', state: 'OD' },
    { id: 'USR-DLR-1', dealerId: 'DLR-OD-01', name: 'Bhubaneswar City Dealer', email: 'dealer@vanguardlpg.in', passwordHash: hash('dealer123'), role: 'DEALER', state: 'OD' },
  ],

  registrations: [],

  statePricing: [
    { stateCode: 'OD', stateName: 'Odisha', domestic14kg: 929, commercial19kg: 1845, emptyCylinderBase: 1650, updatedAt: new Date().toISOString() },
    { stateCode: 'MH', stateName: 'Maharashtra', domestic14kg: 902, commercial19kg: 1798, emptyCylinderBase: 1620, updatedAt: new Date().toISOString() },
    { stateCode: 'DL', stateName: 'Delhi', domestic14kg: 903, commercial19kg: 1802, emptyCylinderBase: 1600, updatedAt: new Date().toISOString() },
    { stateCode: 'WB', stateName: 'West Bengal', domestic14kg: 929, commercial19kg: 1911, emptyCylinderBase: 1650, updatedAt: new Date().toISOString() },
  ],

  discountRules: [
    { id: 'DISC-1', name: 'Festival Bulk Rebate', type: 'PERCENTAGE', value: 2, active: true },
  ],

  products: [
    { id: 'PRD-DOM-14', sku: 'LPG-DOM-14.2', name: 'Domestic Filled Cylinder (14.2 kg)', category: 'DOMESTIC', weightKg: 14.2 },
    { id: 'PRD-COM-19', sku: 'LPG-COM-19', name: 'Commercial Filled Cylinder (19 kg)', category: 'COMMERCIAL', weightKg: 19 },
    { id: 'PRD-EMP-14', sku: 'LPG-EMP-14.2', name: 'Empty Cylinder (14.2 kg Bulk)', category: 'EMPTY', weightKg: 15.3 },
  ],

  warehouses: [
    {
      id: 'WH-OD-01',
      name: 'Cuttack C&F Depot',
      state: 'OD',
      stock: { 'PRD-DOM-14': 1200, 'PRD-COM-19': 600, 'PRD-EMP-14': 2500 },
    },
  ],

  dealerInventory: {
    'DLR-OD-01': { 'PRD-DOM-14': 150, 'PRD-COM-19': 75, 'PRD-EMP-14': 200 },
  },

  purchaseOrders: [],
  payments: [],
  invoices: [],
  dispatches: [],
  auditLogs: [],
};

export const logAudit = (actor, action, entityType, entityId, details = {}) => {
  db.auditLogs.unshift({
    id: `AUD-${Date.now()}-${Math.floor(Math.random() * 100)}`,
    actorId: actor?.id || 'SYSTEM',
    actorRole: actor?.role || 'SYSTEM',
    action,
    entityType,
    entityId,
    details,
    createdAt: new Date().toISOString(),
  });
};