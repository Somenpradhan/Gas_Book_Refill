import { db } from '../data/db.js';

export const listAuditLogs = (_req, res) => {
  res.json({ success: true, data: db.auditLogs });
};