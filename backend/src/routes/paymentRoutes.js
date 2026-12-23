import { Router } from 'express';
import { initiatePayment, listPayments, verifyPayment, listInvoices } from '../controllers/paymentController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.post('/', authenticate, authorize('DISTRIBUTOR'), initiatePayment);
router.get('/', authenticate, authorize('ACCOUNTS', 'SUPER_ADMIN', 'DISTRIBUTOR'), listPayments);
router.patch('/:id/verify', authenticate, authorize('ACCOUNTS', 'SUPER_ADMIN'), verifyPayment);
router.get('/invoices', authenticate, listInvoices);
export default router;