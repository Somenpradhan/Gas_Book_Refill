import { Router } from 'express';
import {
  listProducts,
  listWarehouses,
  getDealerInventory,
  adjustWarehouseStock,
} from '../controllers/productController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.get('/', listProducts);
router.get('/warehouses', authenticate, listWarehouses);
router.patch('/warehouses/stock', authenticate, authorize('SUPER_ADMIN', 'CNF_AGENT'), adjustWarehouseStock);
router.get('/dealer-inventory/:dealerId?', authenticate, getDealerInventory);
export default router;