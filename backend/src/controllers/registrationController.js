import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { db, logAudit } from '../data/db.js';
import { generateRefId } from '../utils/idGenerator.js';

const regSchema = z.object({
  companyName: z.string().min(2),
  contactName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(8),
  stateCode: z.string().length(2),
  gstin: z.string().optional(),
  pan: z.string().optional(),
  address: z.string().min(5),
  documents: z.array(z.string()).optional(),
});

export const submitRegistration = (req, res) => {
  const parsed = regSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: 'Invalid registration data', errors: parsed.error.flatten() });
  }

  const referenceId = generateRefId('REG');
  const registration = {
    referenceId,
    ...parsed.data,
    stateCode: parsed.data.stateCode.toUpperCase(),
    status: 'PENDING',
    distributorId: null,
    rejectionReason: null,
    submittedAt: new Date().toISOString(),
  };

  db.registrations.unshift(registration);
  logAudit(null, 'REGISTRATION_SUBMITTED', 'REGISTRATION', referenceId, { companyName: registration.companyName });

  return res.status(201).json({ success: true, data: registration });
};

export const checkRegistrationStatus = (req, res) => {
  const reg = db.registrations.find((r) => r.referenceId === req.params.referenceId);
  if (!reg) {
    return res.status(404).json({ success: false, message: 'Registration reference not found' });
  }
  return res.json({ success: true, data: reg });
};

export const listRegistrations = (_req, res) => {
  return res.json({ success: true, data: db.registrations });
};

export const reviewRegistration = (req, res) => {
  const { action, rejectionReason } = req.body;
  const reg = db.registrations.find((r) => r.referenceId === req.params.referenceId);
  if (!reg) {
    return res.status(404).json({ success: false, message: 'Registration not found' });
  }

  if (action === 'APPROVE') {
    reg.status = 'APPROVED';
    reg.distributorId = generateRefId('DIST', reg.stateCode);
    reg.reviewedAt = new Date().toISOString();

    db.users.push({
      id: `USR-${Date.now()}`,
      distributorId: reg.distributorId,
      name: reg.companyName,
      email: reg.email,
      passwordHash: bcrypt.hashSync('dist123', 10),
      role: 'DISTRIBUTOR',
      state: reg.stateCode,
    });

    logAudit(req.user, 'REGISTRATION_APPROVED', 'REGISTRATION', reg.referenceId, { distributorId: reg.distributorId });
  } else if (action === 'REJECT') {
    if (!rejectionReason) {
      return res.status(400).json({ success: false, message: 'Rejection reason is required' });
    }
    reg.status = 'REJECTED';
    reg.rejectionReason = rejectionReason;
    reg.reviewedAt = new Date().toISOString();
    logAudit(req.user, 'REGISTRATION_REJECTED', 'REGISTRATION', reg.referenceId, { rejectionReason });
  } else {
    return res.status(400).json({ success: false, message: 'Action must be APPROVE or REJECT' });
  }

  return res.json({ success: true, data: reg });
};