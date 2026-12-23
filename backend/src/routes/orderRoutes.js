import { Router } from 'express';
import { createPurchaseOrder, listPurchaseOrders, getPurchaseOrder } from '../controllers/orderController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.post('/', authenticate, authorize('DISTRIBUTOR'), createPurchaseOrder);
router.get('/', authenticate, listPurchaseOrders);
router.get('/:id', authenticate, getPurchaseOrder);
export default router;