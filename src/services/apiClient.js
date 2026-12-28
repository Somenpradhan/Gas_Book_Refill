import axios from 'axios';
import { ROLES, ROLE_META } from '../config/brand';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { useAppStore } from '../store/useAppStore';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

const STATE_NAME_BY_CODE = {
  OD: 'Odisha',
  WB: 'West Bengal',
  JH: 'Jharkhand',
  CG: 'Chhattisgarh',
  BR: 'Bihar',
  MH: 'Maharashtra',
  GJ: 'Gujarat',
  KA: 'Karnataka',
  TN: 'Tamil Nadu',
  UP: 'Uttar Pradesh',
  DL: 'Delhi NCT',
  TS: 'Telangana',
};

const STATE_CODE_BY_NAME = Object.fromEntries(
  Object.entries(STATE_NAME_BY_CODE).map(([code, name]) => [name.toLowerCase(), code])
);

const ROLE_MAP_FROM_API = {
  SUPER_ADMIN: ROLES.SUPER_ADMIN,
  DISTRIBUTOR: ROLES.DISTRIBUTOR,
  CNF_AGENT: ROLES.CNF_AGENT,
  DEALER: ROLES.DEALER,
  ACCOUNTS: ROLES.ACCOUNTS,
  CUSTOMER: ROLES.CUSTOMER,
};

export function normalizeBackendUser(apiUser) {
  if (!apiUser) return null;

  // Support both Express normalized users and raw Supabase Auth user objects
  // Security: never trust user_metadata for authorization role
  const isSupabaseRaw = Boolean(apiUser.app_metadata || apiUser.user_metadata);
  const rawRole = isSupabaseRaw
    ? apiUser.app_metadata?.role || 'CUSTOMER'
    : apiUser.role;
  const role = ROLE_MAP_FROM_API[String(rawRole || '').toUpperCase()] || String(rawRole || 'customer').toLowerCase();

  const rawState = isSupabaseRaw
    ? apiUser.user_metadata?.state_code || apiUser.user_metadata?.state || 'OD'
    : apiUser.state;
  const stateName = STATE_NAME_BY_CODE[rawState] || rawState || 'Odisha';

  const fullName = isSupabaseRaw
    ? apiUser.user_metadata?.full_name || apiUser.email?.split('@')[0] || 'Bharat Fuel User'
    : apiUser.name;

  const entityId =
    apiUser.distributorId ||
    apiUser.warehouseId ||
    apiUser.dealerId ||
    apiUser.app_metadata?.distributor_id ||
    apiUser.id;

  return {
    id: apiUser.id,
    name: fullName,
    email: apiUser.email,
    phone: apiUser.phone || apiUser.user_metadata?.phone || '+91 1800 202 4890',
    role,
    designation: ROLE_META[role]?.label || 'Operations User',
    state: stateName,
    stateCode: rawState,
    entityId,
    entityName:
      (isSupabaseRaw ? apiUser.user_metadata?.entity_name : null) ||
      fullName,
    distributorId: apiUser.distributorId || null,
    warehouseId: apiUser.warehouseId || null,
    dealerId: apiUser.dealerId || null,
    authProvider: apiUser.authProvider || (isSupabaseRaw ? 'supabase' : 'express'),
  };
}

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

httpClient.interceptors.request.use(async (config) => {
  let token = localStorage.getItem('vanguard_token');
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    if (data?.session?.access_token) {
      token = data.session.access_token;
      localStorage.setItem('vanguard_token', token);
    }
  }
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error?.response?.status === 401 && error?.config?.url !== '/auth/login') {
      localStorage.removeItem('vanguard_token');
      if (isSupabaseConfigured && supabase) {
        await supabase.auth.signOut().catch(() => {});
      }
      useAppStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

const delay = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Service adapter supporting Supabase Auth (with Express JWT verification + Role Guard),
 * standalone Express JWT auth, or local Zustand mock mode.
 */
export const erpService = {
  isMockMode() {
    return USE_MOCK;
  },

  isSupabaseMode() {
    return isSupabaseConfigured;
  },

  async login({ email, password }) {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data?.session || !data?.user) {
        throw new Error(error?.message || 'Supabase authentication failed');
      }

      const token = data.session.access_token;
      localStorage.setItem('vanguard_token', token);

      // Verify Supabase JWT on Express backend & resolve authoritative role/entity bindings
      if (!USE_MOCK) {
        try {
          const meRes = await httpClient.get('/auth/me');
          if (meRes.data?.user) {
            return { token, user: normalizeBackendUser(meRes.data.user) };
          }
        } catch {
          // If Express is temporarily unreachable, fall back to verified Supabase user claims
        }
      }

      return { token, user: normalizeBackendUser(data.user) };
    }

    if (!USE_MOCK) {
      const res = await httpClient.post('/auth/login', { email, password });
      const { token, user } = res.data || {};
      if (token) {
        localStorage.setItem('vanguard_token', token);
      }
      return { token, user: normalizeBackendUser(user) };
    }

    await delay(150);
    const user = useAppStore.getState().loginWithCredentials(email);
    if (!user) {
      throw new Error('Invalid credentials');
    }
    return { token: 'mock-demo-token', user };
  },

  async signUp({ fullName, email, password, phone, state, role, organization }) {
    if (isSupabaseConfigured && supabase) {
      const stateCode = STATE_CODE_BY_NAME[(state || '').toLowerCase()] || 'OD';
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone,
            state,
            state_code: stateCode,
            role: String(role || 'customer').toUpperCase(),
            entity_name: organization || fullName,
          },
        },
      });

      if (error) {
        throw new Error(error.message || 'Supabase registration failed');
      }

      if (!data?.session) {
        return {
          requiresEmailVerification: true,
          email,
          user: null,
        };
      }

      const token = data.session.access_token;
      localStorage.setItem('vanguard_token', token);

      if (!USE_MOCK) {
        try {
          const syncRes = await httpClient.post('/auth/sync-profile');
          if (syncRes.data?.user) {
            return {
              requiresEmailVerification: false,
              token,
              user: normalizeBackendUser(syncRes.data.user),
            };
          }
        } catch {
          // Proceed with Supabase user claims if backend sync endpoint is unreachable
        }
      }

      return {
        requiresEmailVerification: false,
        token,
        user: normalizeBackendUser(data.user),
      };
    }

    const created = useAppStore.getState().registerDemoAccount({
      name: fullName,
      email,
      phone,
      state,
      role,
      entityName: organization,
    });
    return {
      requiresEmailVerification: false,
      token: 'mock-demo-token',
      user: created,
    };
  },

  async getMe() {
    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.auth.getSession();
      const session = data?.session;
      if (!session) return null;
      localStorage.setItem('vanguard_token', session.access_token);

      if (!USE_MOCK) {
        try {
          const res = await httpClient.get('/auth/me');
          if (res.data?.user) return normalizeBackendUser(res.data.user);
        } catch {
          // Fall back to Supabase user claims
        }
      }
      return normalizeBackendUser(session.user);
    }

    if (!USE_MOCK) {
      const res = await httpClient.get('/auth/me');
      return normalizeBackendUser(res.data?.user);
    }
    return useAppStore.getState().currentUser;
  },

  async logout() {
    localStorage.removeItem('vanguard_token');
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    useAppStore.getState().logout();
  },

  async fetchPricing() {
    if (!USE_MOCK) {
      const res = await httpClient.get('/pricing/states');
      return res.data?.data ?? res.data;
    }
    await delay(120);
    return useAppStore.getState().pricing;
  },

  async fetchPurchaseOrders() {
    if (!USE_MOCK) {
      const res = await httpClient.get('/orders');
      return res.data?.data ?? res.data;
    }
    await delay(120);
    return useAppStore.getState().purchaseOrders;
  },

  async createPurchaseOrder(payload) {
    if (!USE_MOCK) {
      const res = await httpClient.post('/orders', payload);
      return res.data?.data ?? res.data;
    }
    await delay(200);
    return useAppStore.getState().createPurchaseOrder(payload);
  },

  async submitRegistration(payload) {
    if (!USE_MOCK) {
      const res = await httpClient.post('/registrations', payload);
      return res.data?.data ?? res.data;
    }
    await delay(250);
    return useAppStore.getState().submitRegistration(payload);
  },

  async lookupRegistration(referenceId) {
    if (!USE_MOCK) {
      const res = await httpClient.get(`/registrations/status/${referenceId}`);
      return res.data?.data ?? res.data;
    }
    await delay(150);
    const regs = useAppStore.getState().registrations;
    return regs.find((r) => r.referenceId.toLowerCase() === referenceId.trim().toLowerCase()) || null;
  },

  async submitPayment(payload) {
    if (!USE_MOCK) {
      const res = await httpClient.post('/payments', payload);
      return res.data?.data ?? res.data;
    }
    await delay(250);
    return useAppStore.getState().submitPayment(payload);
  },

  async verifyPayment(paymentId, decision, rejectionReason) {
    if (!USE_MOCK) {
      const action = decision === 'Approved' ? 'APPROVE' : 'REJECT';
      const res = await httpClient.patch(`/payments/${paymentId}/verify`, { action, rejectionReason });
      return res.data?.data ?? res.data;
    }
    await delay(200);
    return useAppStore.getState().verifyPayment(paymentId, decision, rejectionReason);
  },
};
