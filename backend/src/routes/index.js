import { Router } from 'express';
import authRoutes from './authRoutes.js';
import registrationRoutes from './registrationRoutes.js';
import pricingRoutes from './pricingRoutes.js';
import productRoutes from './productRoutes.js';
import orderRoutes from './orderRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import dispatchRoutes from './dispatchRoutes.js';
import auditRoutes from './auditRoutes.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok', service: 'VanguardLPG API v1' }));
router.use('/auth', authRoutes);
router.use('/registrations', registrationRoutes);
router.use('/pricing', pricingRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/payments', paymentRoutes);
router.use('/dispatches', dispatchRoutes);
router.use('/audit-logs', auditRoutes);

export default router;