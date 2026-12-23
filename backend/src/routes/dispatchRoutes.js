import { Router } from 'express';
import { createDispatch, listDispatches, confirmPod } from '../controllers/dispatchController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.post('/', authenticate, authorize('CNF_AGENT', 'SUPER_ADMIN'), createDispatch);
router.get('/', authenticate, listDispatches);
router.patch('/:id/pod', authenticate, authorize('DEALER', 'SUPER_ADMIN'), confirmPod);
export default router;