import { Router } from 'express';
import {
  submitRegistration,
  checkRegistrationStatus,
  listRegistrations,
  reviewRegistration,
} from '../controllers/registrationController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();
router.post('/', submitRegistration);
router.get('/status/:referenceId', checkRegistrationStatus);
router.get('/', authenticate, authorize('SUPER_ADMIN'), listRegistrations);
router.patch('/:referenceId/review', authenticate, authorize('SUPER_ADMIN'), reviewRegistration);
export default router;