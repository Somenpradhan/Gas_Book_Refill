import { Router } from 'express';
import {
  getStatePricing,
  updateStatePricing,
  getDiscountRules,
  createDiscountRule,
} from '../controllers/pricingController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.get('/states', getStatePricing);
router.put('/states/:stateCode', authenticate, authorize('SUPER_ADMIN'), updateStatePricing);
router.get('/discounts', authenticate, getDiscountRules);
router.post('/discounts', authenticate, authorize('SUPER_ADMIN'), createDiscountRule);
export default router;