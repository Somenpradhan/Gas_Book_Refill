import axios from 'axios';
import { useAppStore } from '../store/useAppStore';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const delay = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Service adapter layer separating UI components & TanStack Query hooks
 * from backend HTTP transport vs. seeded Zustand mock state.
 * Flip VITE_USE_MOCK=false when connecting to a live REST/GraphQL backend.
 */
export const erpService = {
  async fetchPricing() {
    if (!USE_MOCK) {
      const res = await httpClient.get('/pricing');
      return res.data;
    }
    await delay(120);
    return useAppStore.getState().pricing;
  },

  async fetchPurchaseOrders() {
    if (!USE_MOCK) {
      const res = await httpClient.get('/purchase-orders');
      return res.data;
    }
    await delay(120);
    return useAppStore.getState().purchaseOrders;
  },

  async createPurchaseOrder(payload) {
    if (!USE_MOCK) {
      const res = await httpClient.post('/purchase-orders', payload);
      return res.data;
    }
    await delay(200);
    return useAppStore.getState().createPurchaseOrder(payload);
  },

  async submitRegistration(payload) {
    if (!USE_MOCK) {
      const res = await httpClient.post('/registrations', payload);
      return res.data;
    }
    await delay(250);
    return useAppStore.getState().submitRegistration(payload);
  },

  async lookupRegistration(referenceId) {
    if (!USE_MOCK) {
      const res = await httpClient.get(`/registrations/${referenceId}`);
      return res.data;
    }
    await delay(150);
    const regs = useAppStore.getState().registrations;
    return regs.find((r) => r.referenceId.toLowerCase() === referenceId.trim().toLowerCase()) || null;
  },

  async submitPayment(payload) {
    if (!USE_MOCK) {
      const res = await httpClient.post('/payments', payload);
      return res.data;
    }
    await delay(250);
    return useAppStore.getState().submitPayment(payload);
  },

  async verifyPayment(paymentId, decision, rejectionReason) {
    if (!USE_MOCK) {
      const res = await httpClient.post(`/payments/${paymentId}/verify`, { decision, rejectionReason });
      return res.data;
    }
    await delay(200);
    return useAppStore.getState().verifyPayment(paymentId, decision, rejectionReason);
  },
};

