import jwt from 'jsonwebtoken';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { env } from '../config/env.js';
import { isSupabaseConfigured, supabaseAdmin } from '../config/supabase.js';
import { db, logAudit } from '../data/db.js';

const VALID_ROLES = new Set([
  'SUPER_ADMIN',
  'DISTRIBUTOR',
  'CNF_AGENT',
  'DEALER',
  'ACCOUNTS',
  'CUSTOMER',
]);

let cachedJwks = null;
function getSupabaseJwks() {
  if (!env.supabaseUrl) return null;
  if (!cachedJwks) {
    cachedJwks = createRemoteJWKSet(new URL(`${env.supabaseUrl}/auth/v1/.well-known/jwks.json`));
  }
  return cachedJwks;
}

export function normalizeRole(rawRole) {
  const normalized = String(rawRole || '').trim().toUpperCase();
  return VALID_ROLES.has(normalized) ? normalized : 'CUSTOMER';
}

async function resolveProfileFromDb(userId, email) {
  const dbMatch = email
    ? db.users.find((u) => u.email.toLowerCase() === email.toLowerCase())
    : null;

  let profileRow = null;
  if (supabaseAdmin && userId) {
    try {
      const { data } = await supabaseAdmin
        .from('profiles')
        .select('id, email, full_name, role, state_code, distributor_id, warehouse_id, dealer_id')
        .eq('id', userId)
        .maybeSingle();
      if (data) profileRow = data;
    } catch {
      // profiles table may not be provisioned yet; fall back cleanly to JWT metadata
    }
  }

  return { dbMatch, profileRow };
}

function buildAuthenticatedUser({ id, email, name, appMetadata = {}, userMetadata = {}, dbMatch, profileRow, provider }) {
  // Security: NEVER read role from client-editable user_metadata (raw_user_meta_data).
  // Only trust database profiles table, server-controlled app_metadata, or seeded server directory.
  const resolvedRole = normalizeRole(
    profileRow?.role ||
      appMetadata?.role ||
      dbMatch?.role ||
      'CUSTOMER'
  );

  return {
    id: id || dbMatch?.id,
    name:
      profileRow?.full_name ||
      userMetadata?.full_name ||
      userMetadata?.name ||
      dbMatch?.name ||
      email?.split('@')[0] ||
      'Authenticated User',
    email: email || dbMatch?.email || '',
    role: resolvedRole,
    state: profileRow?.state_code || userMetadata?.state || dbMatch?.state || 'OD',
    distributorId:
      profileRow?.distributor_id ||
      appMetadata?.distributor_id ||
      dbMatch?.distributorId ||
      null,
    warehouseId:
      profileRow?.warehouse_id ||
      appMetadata?.warehouse_id ||
      dbMatch?.warehouseId ||
      null,
    dealerId:
      profileRow?.dealer_id ||
      appMetadata?.dealer_id ||
      dbMatch?.dealerId ||
      null,
    authProvider: provider,
  };
}

async function verifySupabaseJwt(token) {
  // 1. Prefer live Supabase Auth verification (validates signature + session revocation across HS256 & ECC keys)
  if (supabaseAdmin) {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (!error && data?.user) {
      const sbUser = data.user;
      const { dbMatch, profileRow } = await resolveProfileFromDb(sbUser.id, sbUser.email);
      return buildAuthenticatedUser({
        id: sbUser.id,
        email: sbUser.email,
        appMetadata: sbUser.app_metadata,
        userMetadata: sbUser.user_metadata,
        dbMatch,
        profileRow,
        provider: 'supabase',
      });
    }
  }

  // 2. Fallback to local Supabase HS256 JWT secret verification if configured
  if (env.supabaseJwtSecret) {
    const payload = jwt.verify(token, env.supabaseJwtSecret);
    const { dbMatch, profileRow } = await resolveProfileFromDb(payload.sub, payload.email);
    return buildAuthenticatedUser({
      id: payload.sub,
      email: payload.email,
      appMetadata: payload.app_metadata,
      userMetadata: payload.user_metadata,
      dbMatch,
      profileRow,
      provider: 'supabase-jwt-secret',
    });
  }

  // 3. Fallback to Supabase asymmetric JWKS verification if SUPABASE_URL is configured
  const jwks = getSupabaseJwks();
  if (jwks) {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: `${env.supabaseUrl}/auth/v1`,
      audience: 'authenticated',
    });
    const { dbMatch, profileRow } = await resolveProfileFromDb(payload.sub, payload.email);
    return buildAuthenticatedUser({
      id: payload.sub,
      email: payload.email,
      appMetadata: payload.app_metadata,
      userMetadata: payload.user_metadata,
      dbMatch,
      profileRow,
      provider: 'supabase-jwks',
    });
  }

  throw new Error('Invalid or expired Supabase token');
}

export const authenticate = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication token required' });
  }

  const token = header.slice(7).trim();
  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication token required' });
  }

  try {
    if (isSupabaseConfigured || env.supabaseJwtSecret || env.supabaseUrl) {
      req.user = await verifySupabaseJwt(token);
      return next();
    }

    // Legacy local Express JWT fallback when Supabase env vars are not set yet
    const localPayload = jwt.verify(token, env.jwtSecret);
    req.user = {
      ...localPayload,
      role: normalizeRole(localPayload.role),
      authProvider: 'local-jwt',
    };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired JWT token' });
  }
};

export const authorize = (...allowedRoles) => {
  const normalizedAllowed = allowedRoles.map(normalizeRole);

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const userRole = normalizeRole(req.user.role);
    if (!normalizedAllowed.includes(userRole)) {
      logAudit(req.user, 'ACCESS_DENIED', 'ROUTE', req.originalUrl, {
        requiredRoles: normalizedAllowed,
        actualRole: userRole,
      });
      return res.status(403).json({
        success: false,
        message: `Forbidden: role ${userRole} does not have permission for this resource`,
        requiredRoles: normalizedAllowed,
      });
    }

    return next();
  };
};
