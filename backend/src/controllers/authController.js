import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { db, logAudit } from '../data/db.js';
import { env } from '../config/env.js';
import { isSupabaseConfigured, supabaseAdmin } from '../config/supabase.js';
import { normalizeRole } from '../middleware/auth.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export const login = async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Valid email and password required',
      errors: parsed.error.flatten(),
    });
  }

  // If Supabase is configured on backend, authenticate directly with Supabase Auth
  if (isSupabaseConfigured && supabaseAdmin) {
    const { data, error } = await supabaseAdmin.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    if (error || !data?.session || !data?.user) {
      return res.status(401).json({
        success: false,
        message: error?.message || 'Invalid Supabase credentials',
      });
    }

    const sbUser = data.user;
    const dbMatch = db.users.find((u) => u.email.toLowerCase() === sbUser.email.toLowerCase());
    const payload = {
      id: sbUser.id,
      name: sbUser.user_metadata?.full_name || dbMatch?.name || sbUser.email.split('@')[0],
      email: sbUser.email,
      role: normalizeRole(sbUser.app_metadata?.role || dbMatch?.role || 'CUSTOMER'),
      state: sbUser.user_metadata?.state || dbMatch?.state || 'OD',
      distributorId: dbMatch?.distributorId || sbUser.app_metadata?.distributor_id || null,
      warehouseId: dbMatch?.warehouseId || sbUser.app_metadata?.warehouse_id || null,
      dealerId: dbMatch?.dealerId || sbUser.app_metadata?.dealer_id || null,
      authProvider: 'supabase',
    };

    logAudit(payload, 'LOGIN', 'USER', payload.id);
    return res.json({ success: true, token: data.session.access_token, user: payload });
  }

  // Local Express fallback when Supabase env vars are not configured yet
  const user = db.users.find((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());
  if (!user || !bcrypt.compareSync(parsed.data.password, user.passwordHash)) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  const payload = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    state: user.state,
    distributorId: user.distributorId,
    warehouseId: user.warehouseId,
    dealerId: user.dealerId,
  };

  const token = jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  logAudit(payload, 'LOGIN', 'USER', user.id);

  return res.json({ success: true, token, user: payload });
};

export const getMe = (req, res) => {
  return res.json({ success: true, user: req.user });
};

export const syncProfile = async (req, res) => {
  // Always trusts verified JWT identity (req.user) — never escalates role from body
  logAudit(req.user, 'SESSION_VERIFIED', 'USER', req.user.id, {
    provider: req.user.authProvider,
    role: req.user.role,
  });
  return res.json({ success: true, user: req.user });
};
