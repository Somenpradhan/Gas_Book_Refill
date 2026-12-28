import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BRAND, ROLES } from '../config/brand';
import {
  CYLINDER_PRODUCTS,
  DEMO_USERS,
  INDIAN_STATES,
  INITIAL_AUDIT_LOGS,
  INITIAL_CNF_AGENTS,
  INITIAL_DEALERS,
  INITIAL_DISCOUNTS,
  INITIAL_DISTRIBUTORS,
  INITIAL_EMPTY_RETURNS,
  INITIAL_EMPTY_TIERS,
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_PRICE_HISTORY,
  INITIAL_PRICING,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_REGISTRATIONS,
  INITIAL_STOCK_TRANSFERS,
} from '../mocks/seedData';

const getInitialState = () => ({
  currentUser: DEMO_USERS[1], // Default demo preview or null on public
  isAuthenticated: false,
  states: INDIAN_STATES,
  products: CYLINDER_PRODUCTS,
  pricing: INITIAL_PRICING,
  priceHistory: INITIAL_PRICE_HISTORY,
  distributors: INITIAL_DISTRIBUTORS,
  discounts: INITIAL_DISCOUNTS,
  registrations: INITIAL_REGISTRATIONS,
  cnfAgents: INITIAL_CNF_AGENTS,
  dealers: INITIAL_DEALERS,
  emptyTiers: INITIAL_EMPTY_TIERS,
  emptyReturns: INITIAL_EMPTY_RETURNS,
  purchaseOrders: INITIAL_PURCHASE_ORDERS,
  payments: INITIAL_PAYMENTS,
  invoices: INITIAL_INVOICES,
  stockTransfers: INITIAL_STOCK_TRANSFERS,
  notifications: INITIAL_NOTIFICATIONS,
  auditLogs: INITIAL_AUDIT_LOGS,
  taxConfig: BRAND.taxConfig,
  refillBookings: [
    {
      id: 'BF123456',
      provider: 'Bharat Fuel Domestic',
      consumerNumber: '17000482910451283',
      cylinderType: '14.2 kg (Domestic)',
      state: 'Odisha',
      customerName: 'Somen Pradhan',
      phone: '+91 98610 22310',
      address: 'Flat 402, Sai Enclave, Patia, Bhubaneswar, Odisha 751024',
      paymentMethod: 'UPI',
      amount: 950,
      status: 'Out for Delivery',
      bookingTime: '11 Dec 2025, 10:25 AM',
      shortDate: '11 Dec 2025',
      expectedWindow: 'Today, 4:30 PM – 6:00 PM',
      assignedDealer: 'Cuttack Metro Gas Agency',
      createdAt: '2025-12-11T10:25:00+05:30',
      timeline: [
        { label: 'Booked', time: '11 Dec, 10:25 AM', done: true },
        { label: 'Processing', time: '11 Dec, 11:10 AM', done: true },
        { label: 'Out for Delivery', time: 'Today, 4:30 PM – 6:00 PM', done: true, current: true },
        { label: 'Delivered', time: 'Pending Handover', done: false },
      ],
    },
    {
      id: 'BF123455',
      provider: 'Bharat Fuel Commercial',
      consumerNumber: '17000482910451283',
      cylinderType: '19 kg (Commercial)',
      state: 'Odisha',
      customerName: 'Somen Pradhan',
      phone: '+91 98610 22310',
      address: 'Flat 402, Sai Enclave, Patia, Bhubaneswar, Odisha 751024',
      paymentMethod: 'UPI',
      amount: 1850,
      status: 'Delivered',
      bookingTime: '20 Nov 2025, 09:40 AM',
      shortDate: '20 Nov 2025',
      expectedWindow: 'Delivered 20 Nov 2025',
      assignedDealer: 'Cuttack Metro Gas Agency',
      createdAt: '2025-11-20T09:40:00+05:30',
      timeline: [
        { label: 'Booked', time: '20 Nov, 09:40 AM', done: true },
        { label: 'Processing', time: '20 Nov, 10:15 AM', done: true },
        { label: 'Out for Delivery', time: '20 Nov, 01:20 PM', done: true },
        { label: 'Delivered', time: '20 Nov, 03:10 PM', done: true },
      ],
    },
    {
      id: 'BF123454',
      provider: 'Bharat Fuel Industrial',
      consumerNumber: '17000482910451283',
      cylinderType: '47 kg (Industrial)',
      state: 'Odisha',
      customerName: 'Somen Pradhan',
      phone: '+91 98610 22310',
      address: 'Flat 402, Sai Enclave, Patia, Bhubaneswar, Odisha 751024',
      paymentMethod: 'Card',
      amount: 4533,
      status: 'Delivered',
      bookingTime: '02 Oct 2025, 11:05 AM',
      shortDate: '02 Oct 2025',
      expectedWindow: 'Delivered 02 Oct 2025',
      assignedDealer: 'Puri Coastal Distributors',
      createdAt: '2025-10-02T11:05:00+05:30',
      timeline: [
        { label: 'Booked', time: '02 Oct, 11:05 AM', done: true },
        { label: 'Processing', time: '02 Oct, 11:40 AM', done: true },
        { label: 'Out for Delivery', time: '02 Oct, 02:10 PM', done: true },
        { label: 'Delivered', time: '02 Oct, 04:00 PM', done: true },
      ],
    },
  ],
});

let idCounter = 100;

function makeId(prefix) {
  idCounter = (idCounter + 1) % 900;
  return `${prefix}-${Date.now().toString(36).slice(-4).toUpperCase()}${idCounter}`;
}

function nowIso() {
  return new Date().toISOString();
}

export const useAppStore = create(
  persist(
    (set, get) => ({
      ...getInitialState(),

      // ---------------- AUTH & ROLE SWITCHING ----------------
      loginWithRole: (role, customEmail) => {
        const matched =
          DEMO_USERS.find((u) => (customEmail ? u.email.toLowerCase() === customEmail.toLowerCase() : u.role === role)) ||
          DEMO_USERS.find((u) => u.role === role) ||
          DEMO_USERS[1];
        set({
          currentUser: matched,
          isAuthenticated: true,
        });
        return matched;
      },

      registerDemoAccount: ({ name, email, phone, state: userState, role, entityName }) => {
        const store = get();
        const fallbackUser = DEMO_USERS.find((u) => u.role === role) || DEMO_USERS[0];
        const distMatch = store.distributors.find((d) => d.state === userState) || store.distributors[0];
        const cnfMatch = store.cnfAgents.find((c) => c.state === userState) || store.cnfAgents[0];
        const dealerMatch = store.dealers.find((d) => d.state === userState) || store.dealers[0];

        const entityId =
          role === ROLES.DISTRIBUTOR
            ? distMatch?.id || fallbackUser.entityId
            : role === ROLES.CNF_AGENT
            ? cnfMatch?.id || fallbackUser.entityId
            : role === ROLES.DEALER
            ? dealerMatch?.id || fallbackUser.entityId
            : role === ROLES.CUSTOMER
            ? `CUST-FG-${Math.floor(1000 + Math.random() * 9000)}`
            : fallbackUser.entityId;

        const newUser = {
          id: makeId('USR'),
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone?.trim() || fallbackUser.phone,
          role,
          designation: fallbackUser.designation,
          state: userState || fallbackUser.state,
          entityId,
          entityName: entityName?.trim() || (role === ROLES.CUSTOMER ? `${name.trim()} (Household Account)` : fallbackUser.entityName),
        };

        set({
          currentUser: newUser,
          isAuthenticated: true,
        });
        return newUser;
      },

      loginWithCredentials: (email) => {
        const normalized = email.trim().toLowerCase();
        const foundDemo = DEMO_USERS.find((u) => u.email.toLowerCase() === normalized);
        if (foundDemo) {
          set({ currentUser: foundDemo, isAuthenticated: true });
          return foundDemo;
        }
        // Check newly approved distributors
        const foundDist = get().distributors.find((d) => d.email.toLowerCase() === normalized);
        if (foundDist) {
          const user = {
            id: `USR-${foundDist.id}`,
            name: foundDist.ownerName,
            email: foundDist.email,
            phone: foundDist.phone,
            role: ROLES.DISTRIBUTOR,
            designation: 'Authorized Distributor',
            state: foundDist.state,
            entityId: foundDist.id,
            entityName: foundDist.businessName,
          };
          set({ currentUser: user, isAuthenticated: true });
          return user;
        }
        return null;
      },

      setAuthenticatedUser: (user) => {
        if (!user) return null;
        set({ currentUser: user, isAuthenticated: true });
        return user;
      },

      switchDemoRole: (role) => {
        const target = DEMO_USERS.find((u) => u.role === role);
        if (!target) return null;
        set({ currentUser: target, isAuthenticated: true });
        return target;
      },

      logout: () => {
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem('vanguard_token');
        }
        set({ isAuthenticated: false });
      },

      resetDemoData: () => {
        const fresh = getInitialState();
        set({ ...fresh, isAuthenticated: get().isAuthenticated, currentUser: get().currentUser });
      },

      // ---------------- REGISTRATION WORKFLOW ----------------
      submitRegistration: (payload) => {
        const referenceId = `REG-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        const newReg = {
          ...payload,
          referenceId,
          status: 'Pending Verification',
          submittedAt: nowIso(),
          distributorId: null,
          remarks: 'Submitted online. Awaiting compliance & KYC review.',
        };
        set((state) => ({
          registrations: [newReg, ...state.registrations],
          notifications: [
            {
              id: makeId('NTF'),
              title: `New Distributor Application: ${payload.businessName}`,
              message: `Reference ${referenceId} from ${payload.city}, ${payload.state} is pending verification.`,
              role: ROLES.SUPER_ADMIN,
              type: 'registration',
              read: false,
              createdAt: nowIso(),
            },
            ...state.notifications,
          ],
          auditLogs: [
            {
              id: makeId('AUD'),
              timestamp: nowIso(),
              actor: `${payload.ownerName} (Applicant)`,
              module: 'Registration',
              action: `Submitted distributor onboarding application ${referenceId}`,
              ip: '10.24.80.14',
            },
            ...state.auditLogs,
          ],
        }));
        return newReg;
      },

      reviewRegistration: (referenceId, decision, remarks) => {
        const state = get();
        const target = state.registrations.find((r) => r.referenceId === referenceId);
        if (!target) return null;

        let assignedDistId = target.distributorId;
        let updatedDistributors = state.distributors;

        if (decision === 'Approved' && !assignedDistId) {
          const stateObj = state.states.find((s) => s.name === target.state);
          const stateCode = stateObj ? stateObj.code : 'IN';
          const seq = String(state.distributors.length + 1).padStart(4, '0');
          assignedDistId = `DIST-${stateCode}-2026-${seq}`;
          while (state.distributors.some((d) => d.id === assignedDistId)) {
            assignedDistId = `DIST-${stateCode}-2026-${Math.floor(1000 + Math.random() * 9000)}`;
          }

          const cnfMatch = state.cnfAgents.find((c) => c.state === target.state) || state.cnfAgents[0];

          const newDistributor = {
            id: assignedDistId,
            businessName: target.businessName,
            ownerName: target.ownerName,
            email: target.email,
            phone: target.phone,
            state: target.state,
            district: target.district,
            city: target.city,
            postalCode: target.postalCode,
            address: target.address,
            gstin: target.gstin,
            pan: target.pan,
            pesoLicense: target.pesoLicense,
            status: 'Approved',
            assignedCnfId: cnfMatch.id,
            filledStock: { '14.2 kg': 0, '5 kg': 0, '19 kg': 0, '47.5 kg': 0 },
            emptyStock: { '14.2 kg': 0, '5 kg': 0, '19 kg': 0, '47.5 kg': 0 },
            creditLimit: 1500000,
            joinedAt: nowIso().slice(0, 10),
          };
          updatedDistributors = [newDistributor, ...state.distributors];
        }

        const updatedRegs = state.registrations.map((r) =>
          r.referenceId === referenceId
            ? {
                ...r,
                status: decision,
                distributorId: assignedDistId,
                remarks: remarks || r.remarks,
              }
            : r
        );

        set({
          registrations: updatedRegs,
          distributors: updatedDistributors,
          notifications: [
            {
              id: makeId('NTF'),
              title: `Registration ${decision}: ${target.businessName}`,
              message:
                decision === 'Approved'
                  ? `Application ${referenceId} approved. Unique Distributor ID ${assignedDistId} issued.`
                  : `Application ${referenceId} marked as ${decision}. ${remarks || ''}`,
              role: 'all',
              type: 'registration',
              read: false,
              createdAt: nowIso(),
            },
            ...state.notifications,
          ],
          auditLogs: [
            {
              id: makeId('AUD'),
              timestamp: nowIso(),
              actor: `${state.currentUser?.name || 'Super Admin'}`,
              module: 'Distributor Onboarding',
              action: `Marked ${referenceId} as ${decision}${assignedDistId ? ` (${assignedDistId})` : ''}`,
              ip: '10.24.18.4',
            },
            ...state.auditLogs,
          ],
        });

        return { referenceId, decision, distributorId: assignedDistId };
      },

      // ---------------- PRICING & DISCOUNTS ----------------
      getEffectiveDiscount: (distributorId, category, referencePrice) => {
        const state = get();
        const rule = state.discounts.find(
          (d) => d.distributorId === distributorId && d.category === category
        );
        if (rule) {
          if (rule.mode === 'percentage') {
            return Math.round((Number(referencePrice) * Number(rule.value)) / 100);
          }
          return Number(rule.value);
        }
        return null;
      },

      updateDailyPrice: (priceId, newReferencePrice, sourceRef) => {
        const state = get();
        const target = state.pricing.find((p) => p.id === priceId);
        if (!target) return;

        const updatedPricing = state.pricing.map((p) =>
          p.id === priceId
            ? {
                ...p,
                previousPrice: p.referencePrice,
                referencePrice: Number(newReferencePrice),
                effectiveAt: nowIso(),
                sourceRef: sourceRef || p.sourceRef,
              }
            : p
        );

        const diff = Number(newReferencePrice) - Number(target.referencePrice);
        const sign = diff >= 0 ? `+₹${diff}` : `-₹${Math.abs(diff)}`;

        set({
          pricing: updatedPricing,
          notifications: [
            {
              id: makeId('NTF'),
              title: `Price Update: ${target.state} ${target.category} (${target.capacity})`,
              message: `Reference rate updated to ₹${newReferencePrice} (${sign} vs previous ₹${target.referencePrice}). Existing confirmed POs retain locked rates.`,
              role: 'all',
              type: 'pricing',
              read: false,
              createdAt: nowIso(),
            },
            ...state.notifications,
          ],
          auditLogs: [
            {
              id: makeId('AUD'),
              timestamp: nowIso(),
              actor: state.currentUser?.name || 'Super Admin',
              module: 'Daily Pricing',
              action: `Updated ${target.state} ${target.category} ${target.capacity} reference price from ₹${target.referencePrice} to ₹${newReferencePrice}`,
              ip: '10.24.18.4',
            },
            ...state.auditLogs,
          ],
        });
      },

      addPricingEntry: (entry) => {
        const id = `PRC-${entry.state.slice(0, 2).toUpperCase()}-${entry.category.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-3)}`;
        const newRow = {
          id,
          state: entry.state,
          category: entry.category,
          capacity: entry.capacity,
          referencePrice: Number(entry.referencePrice),
          previousPrice: Number(entry.previousPrice || entry.referencePrice),
          defaultDiscount: Number(entry.defaultDiscount || 0),
          effectiveAt: nowIso(),
          sourceRef: entry.sourceRef || 'Manual Admin Demo Schedule',
        };
        set((state) => ({
          pricing: [newRow, ...state.pricing],
          auditLogs: [
            {
              id: makeId('AUD'),
              timestamp: nowIso(),
              actor: state.currentUser?.name || 'Super Admin',
              module: 'Daily Pricing',
              action: `Added pricing row ${entry.state} ${entry.category} ${entry.capacity} @ ₹${entry.referencePrice}`,
              ip: '10.24.18.4',
            },
            ...state.auditLogs,
          ],
        }));
        return newRow;
      },

      upsertDiscount: ({ distributorId, category, mode, value }) => {
        const state = get();
        const dist = state.distributors.find((d) => d.id === distributorId);
        if (!dist) return;
        const existing = state.discounts.find(
          (d) => d.distributorId === distributorId && d.category === category
        );
        const updatedDiscounts = existing
          ? state.discounts.map((d) =>
              d.id === existing.id
                ? {
                    ...d,
                    mode,
                    value: Number(value),
                    updatedAt: nowIso().slice(0, 10),
                    authorizedBy: state.currentUser?.name || 'Super Admin',
                  }
                : d
            )
          : [
              {
                id: makeId('DISC'),
                distributorId,
                distributorName: dist.businessName,
                category,
                mode,
                value: Number(value),
                updatedAt: nowIso().slice(0, 10),
                authorizedBy: state.currentUser?.name || 'Super Admin',
              },
              ...state.discounts,
            ];

        set({
          discounts: updatedDiscounts,
          auditLogs: [
            {
              id: makeId('AUD'),
              timestamp: nowIso(),
              actor: state.currentUser?.name || 'Super Admin',
              module: 'Discount Control',
              action: `Set ${category} discount for ${dist.businessName} to ${mode === 'percentage' ? `${value}%` : `₹${value}`}`,
              ip: '10.24.18.4',
            },
            ...state.auditLogs,
          ],
        });
      },

      // ---------------- PURCHASE ORDERS ----------------
      createPurchaseOrder: (payload) => {
        const state = get();
        const poId = `PO-2026-${Math.floor(1050 + state.purchaseOrders.length + Math.random() * 800)}`;
        const cnf = state.cnfAgents.find((c) => c.id === payload.assignedCnfId) || state.cnfAgents[0];
        const status = payload.saveAsDraft ? 'Draft' : 'Submitted';

        const newPO = {
          id: poId,
          poType: payload.poType || 'Filled LPG',
          distributorId: payload.distributorId,
          distributorName: payload.distributorName,
          state: payload.state,
          category: payload.category,
          capacity: payload.capacity,
          quantity: Number(payload.quantity),
          referencePriceSnapshot: Number(payload.referencePriceSnapshot),
          discountSnapshot: Number(payload.discountSnapshot),
          finalUnitPrice: Number(payload.finalUnitPrice),
          chargesAndTaxes: Number(payload.chargesAndTaxes),
          totalAmount: Number(payload.totalAmount),
          deliveryAddress: payload.deliveryAddress,
          assignedCnfId: cnf.id,
          assignedCnfName: cnf.name,
          assignedDealerId: null,
          assignedDealerName: null,
          status,
          paymentStatus: 'Unpaid',
          vehicleNumber: null,
          driverName: null,
          challanNumber: null,
          notes: payload.notes || '',
          createdAt: nowIso(),
          history: [
            {
              status,
              at: nowIso(),
              by: state.currentUser?.name || payload.distributorName,
              note: `PO created with locked unit price ₹${payload.finalUnitPrice} (Ref ₹${payload.referencePriceSnapshot} - Discount ₹${payload.discountSnapshot}).`,
            },
          ],
        };

        set({
          purchaseOrders: [newPO, ...state.purchaseOrders],
          notifications: [
            {
              id: makeId('NTF'),
              title: `New Purchase Order ${poId}`,
              message: `${payload.distributorName} placed ${status} order for ${payload.quantity} × ${payload.capacity} (${payload.category}).`,
              role: ROLES.SUPER_ADMIN,
              type: 'order',
              read: false,
              createdAt: nowIso(),
            },
            ...state.notifications,
          ],
          auditLogs: [
            {
              id: makeId('AUD'),
              timestamp: nowIso(),
              actor: state.currentUser?.name || payload.distributorName,
              module: 'Purchase Orders',
              action: `Created ${poId} (${payload.quantity} units, Total ₹${payload.totalAmount})`,
              ip: '10.24.22.19',
            },
            ...state.auditLogs,
          ],
        });
        return newPO;
      },

      updatePurchaseOrderStatus: (poId, nextStatus, note, extraFields = {}) => {
        const state = get();
        const po = state.purchaseOrders.find((p) => p.id === poId);
        const actor = state.currentUser?.name || 'System User';
        const effectiveStatus = nextStatus === 'Approved' ? 'Awaiting Payment' : nextStatus;
        if (!po || po.status === effectiveStatus) return null;

        const updatedPOs = state.purchaseOrders.map((p) =>
          p.id === poId
            ? {
                ...p,
                ...extraFields,
                status: effectiveStatus,
                history: [
                  ...p.history,
                  {
                    status: effectiveStatus,
                    at: nowIso(),
                    by: actor,
                    note: note || `Order moved to ${effectiveStatus}.`,
                  },
                ],
              }
            : p
        );

        let updatedDistributors = state.distributors;
        if (effectiveStatus === 'Completed') {
          updatedDistributors = state.distributors.map((d) => {
            if (d.id !== po.distributorId) return d;
            if (po.poType === 'Empty Cylinders') {
              return {
                ...d,
                emptyStock: {
                  ...d.emptyStock,
                  [po.capacity]: (d.emptyStock[po.capacity] || 0) + po.quantity,
                },
              };
            }
            return {
              ...d,
              filledStock: {
                ...d.filledStock,
                [po.capacity]: (d.filledStock[po.capacity] || 0) + po.quantity,
              },
            };
          });
        }

        set({
          purchaseOrders: updatedPOs,
          distributors: updatedDistributors,
          notifications: [
            {
              id: makeId('NTF'),
              title: `PO ${poId} — ${effectiveStatus}`,
              message: note || `Purchase order ${poId} updated to ${effectiveStatus} by ${actor}.`,
              role: ROLES.DISTRIBUTOR,
              type: 'order',
              read: false,
              createdAt: nowIso(),
            },
            ...state.notifications,
          ],
          auditLogs: [
            {
              id: makeId('AUD'),
              timestamp: nowIso(),
              actor,
              module: 'Purchase Orders',
              action: `Transitioned ${poId} to ${effectiveStatus}`,
              ip: '10.24.18.4',
            },
            ...state.auditLogs,
          ],
        });
      },

      // ---------------- EMPTY CYLINDER ORDERS & RETURNS ----------------
      updateEmptyTiers: (tiers) => {
        set((state) => ({
          emptyTiers: tiers,
          auditLogs: [
            {
              id: makeId('AUD'),
              timestamp: nowIso(),
              actor: state.currentUser?.name || 'Super Admin',
              module: 'Empty Cylinders',
              action: 'Updated bulk pricing tier schedule for empty LPG cylinders',
              ip: '10.24.18.4',
            },
            ...state.auditLogs,
          ],
        }));
      },

      createEmptyReturn: (payload) => {
        const state = get();
        const cnf = state.cnfAgents.find((c) => c.id === payload.targetCnfId) || state.cnfAgents[0];
        const newRet = {
          id: `RET-2026-${Math.floor(210 + state.emptyReturns.length + Math.random() * 500)}`,
          distributorId: payload.distributorId,
          distributorName: payload.distributorName,
          capacity: payload.capacity,
          quantity: Number(payload.quantity),
          condition: payload.condition,
          targetCnfId: cnf.id,
          targetCnfName: cnf.name,
          status: 'In Transit',
          createdAt: nowIso().slice(0, 10),
        };
        set({
          emptyReturns: [newRet, ...state.emptyReturns],
          distributors: state.distributors.map((d) =>
            d.id === payload.distributorId
              ? {
                  ...d,
                  emptyStock: {
                    ...d.emptyStock,
                    [payload.capacity]: Math.max(0, (d.emptyStock[payload.capacity] || 0) - Number(payload.quantity)),
                  },
                }
              : d
          ),
        });
        return newRet;
      },

      // ---------------- PAYMENTS & ACCOUNTS VERIFICATION ----------------
      submitPayment: (payload) => {
        const state = get();
        const po = state.purchaseOrders.find((p) => p.id === payload.poId);
        if (!po) return null;

        const payId = `PAY-2026-${Math.floor(510 + state.payments.length + Math.random() * 400)}`;
        const gatewayStatus =
          payload.simulateFailure
            ? 'Gateway Failed'
            : payload.method === 'Approved Offline Payment'
            ? 'Pending Settlement'
            : 'Gateway Confirmed';

        const accountsStatus = payload.simulateFailure ? 'Rejected' : 'Pending Verification';

        const newPayment = {
          id: payId,
          poId: po.id,
          distributorId: po.distributorId,
          distributorName: po.distributorName,
          poAmount: po.totalAmount,
          amount: Number(payload.amount),
          method: payload.method,
          transactionRef: payload.transactionRef,
          paidAt: nowIso(),
          gatewayStatus,
          accountsStatus,
          proofFile: payload.proofFile || `Receipt_${payId}.pdf`,
          reviewedBy: null,
          reviewedAt: null,
          rejectionReason: payload.simulateFailure ? 'Simulated payment gateway failure.' : null,
        };

        const updatedPOs = state.purchaseOrders.map((p) =>
          p.id === po.id
            ? {
                ...p,
                status: payload.simulateFailure ? 'Awaiting Payment' : 'Payment Under Verification',
                paymentStatus: payload.simulateFailure ? 'Gateway Failed' : 'Pending Verification',
                history: [
                  ...p.history,
                  {
                    status: payload.simulateFailure ? 'Gateway Failed' : 'Payment Under Verification',
                    at: nowIso(),
                    by: state.currentUser?.name || po.distributorName,
                    note: payload.simulateFailure
                      ? `Gateway transaction ${payload.transactionRef} failed.`
                      : `Payment ${payId} (${payload.method}, Ref: ${payload.transactionRef}) submitted for Accounts verification.`,
                  },
                ],
              }
            : p
        );

        set({
          payments: [newPayment, ...state.payments],
          purchaseOrders: updatedPOs,
          notifications: [
            {
              id: makeId('NTF'),
              title: payload.simulateFailure
                ? `Payment Failed for ${po.id}`
                : `Payment Verification Needed: ${po.id}`,
              message: payload.simulateFailure
                ? `Transaction ${payload.transactionRef} declined by gateway.`
                : `₹${Number(payload.amount).toLocaleString('en-IN')} via ${payload.method} awaiting Accounts approval.`,
              role: ROLES.ACCOUNTS,
              type: 'payment',
              read: false,
              createdAt: nowIso(),
            },
            ...state.notifications,
          ],
        });
        return newPayment;
      },

      verifyPayment: (paymentId, decision, rejectionReason) => {
        const state = get();
        const payment = state.payments.find((p) => p.id === paymentId);
        if (!payment || payment.accountsStatus !== 'Pending Verification') return null;
        const po = state.purchaseOrders.find((p) => p.id === payment.poId);
        const reviewer = state.currentUser?.name || 'Priya Nair';

        const updatedPayments = state.payments.map((p) =>
          p.id === paymentId
            ? {
                ...p,
                accountsStatus: decision,
                reviewedBy: reviewer,
                reviewedAt: nowIso(),
                rejectionReason: decision === 'Rejected' ? rejectionReason : null,
              }
            : p
        );

        let updatedInvoices = state.invoices;
        let updatedPOs = state.purchaseOrders;

        if (po) {
          const nextPoStatus = decision === 'Approved' ? 'Assigned to C&F' : 'Awaiting Payment';
          updatedPOs = state.purchaseOrders.map((p) =>
            p.id === po.id
              ? {
                  ...p,
                  status: nextPoStatus,
                  paymentStatus: decision,
                  history: [
                    ...p.history,
                    {
                      status: decision === 'Approved' ? 'Payment Approved' : 'Payment Rejected',
                      at: nowIso(),
                      by: reviewer,
                      note:
                        decision === 'Approved'
                          ? `Accounts verified ${payment.transactionRef}. Invoice generated & forwarded to ${p.assignedCnfName}.`
                          : `Payment rejected: ${rejectionReason}`,
                    },
                  ],
                }
              : p
          );

          if (decision === 'Approved') {
            const dist = state.distributors.find((d) => d.id === po.distributorId);
            const invoiceType =
              po.poType === 'Empty Cylinders'
                ? 'Empty Cylinder Invoice'
                : po.category === 'Commercial'
                ? 'Commercial LPG Invoice'
                : 'Domestic LPG Invoice';

            const gstRate =
              po.poType === 'Empty Cylinders'
                ? state.taxConfig.emptyCylinderGstPercent
                : po.category === 'Commercial'
                ? state.taxConfig.commercialGstPercent
                : state.taxConfig.domesticGstPercent;

            const taxable = po.finalUnitPrice * po.quantity;
            const handling =
              po.poType === 'Empty Cylinders' ? 0 : po.quantity * state.taxConfig.handlingChargePerCylinder;
            const taxAmount = Math.round((taxable * gstRate) / 100);

            const newInvoice = {
              invoiceNumber: `INV-2026-${Math.floor(9010 + state.invoices.length + Math.random() * 800)}`,
              invoiceType,
              invoiceDate: nowIso().slice(0, 10),
              poId: po.id,
              distributorId: po.distributorId,
              distributorName: po.distributorName,
              distributorGstin: dist?.gstin || 'DEMO-GSTIN',
              billingAddress: dist?.address || po.deliveryAddress,
              deliveryAddress: po.deliveryAddress,
              items: [
                {
                  description:
                    po.poType === 'Empty Cylinders'
                      ? `Empty Steel LPG Cylinder Shell — ${po.capacity}`
                      : `${po.category} LPG Refilled Cylinder (${po.capacity})`,
                  hsn: po.poType === 'Empty Cylinders' ? '73110010' : '27111900',
                  quantity: po.quantity,
                  referencePrice: po.referencePriceSnapshot,
                  discount: po.discountSnapshot,
                  unitPrice: po.finalUnitPrice,
                  taxableAmount: taxable,
                },
              ],
              handlingCharges: handling,
              taxLabel: `GST ${gstRate}% (Illustrative)`,
              taxAmount,
              grandTotal: po.totalAmount,
              paymentRef: payment.transactionRef,
              paymentStatus: 'Paid',
              signatory: `${reviewer} — Authorized Signatory`,
            };
            updatedInvoices = [newInvoice, ...state.invoices];
          }
        }

        set({
          payments: updatedPayments,
          purchaseOrders: updatedPOs,
          invoices: updatedInvoices,
          notifications: [
            {
              id: makeId('NTF'),
              title: `Payment ${decision}: ${payment.poId}`,
              message:
                decision === 'Approved'
                  ? `Payment ${payment.id} approved by Accounts. Invoice generated and order routed to C&F.`
                  : `Payment ${payment.id} rejected: ${rejectionReason}`,
              role: ROLES.DISTRIBUTOR,
              type: 'payment',
              read: false,
              createdAt: nowIso(),
            },
            ...state.notifications,
          ],
          auditLogs: [
            {
              id: makeId('AUD'),
              timestamp: nowIso(),
              actor: `${reviewer} (Accounts)`,
              module: 'Payment Verification',
              action: `${decision} payment ${paymentId} for ${payment.poId}${decision === 'Rejected' ? ` — ${rejectionReason}` : ''}`,
              ip: '10.24.19.12',
            },
            ...state.auditLogs,
          ],
        });
      },

      // ---------------- C&F DISPATCH & DEALER RECEIPT ----------------
      dispatchPurchaseOrder: (poId, { dealerId, vehicleNumber, driverName, challanNumber, dispatchNow }) => {
        const state = get();
        const po = state.purchaseOrders.find((p) => p.id === poId);
        if (!po) return null;
        const dealer = state.dealers.find((d) => d.id === dealerId);
        const nextStatus = dispatchNow ? 'Dispatched' : 'Ready for Dispatch';
        const cnfActor = state.currentUser?.name || po.assignedCnfName;
        const finalChallan = challanNumber || `CH-${po.state.slice(0, 2).toUpperCase()}-2026-${Math.floor(100 + Math.random() * 899)}`;

        const updatedPOs = state.purchaseOrders.map((p) =>
          p.id === poId
            ? {
                ...p,
                assignedDealerId: dealer ? dealer.id : p.assignedDealerId,
                assignedDealerName: dealer ? dealer.name : p.assignedDealerName,
                vehicleNumber,
                driverName,
                challanNumber: finalChallan,
                status: nextStatus,
                history: [
                  ...p.history,
                  {
                    status: nextStatus,
                    at: nowIso(),
                    by: cnfActor,
                    note: `${nextStatus} via ${vehicleNumber} (Driver: ${driverName}, Challan: ${finalChallan})${dealer ? ` → Dealer: ${dealer.name}` : ''}.`,
                  },
                ],
              }
            : p
        );

        const updatedCnf = state.cnfAgents.map((c) => {
          if (c.id !== po.assignedCnfId) return c;
          const cap = po.capacity;
          return {
            ...c,
            filledInventory:
              po.poType === 'Empty Cylinders'
                ? c.filledInventory
                : { ...c.filledInventory, [cap]: Math.max(0, (c.filledInventory[cap] || 0) - po.quantity) },
            emptyInventory:
              po.poType === 'Empty Cylinders'
                ? { ...c.emptyInventory, [cap]: Math.max(0, (c.emptyInventory[cap] || 0) - po.quantity) }
                : c.emptyInventory,
            outgoingStock: c.outgoingStock + po.quantity,
          };
        });

        const newTransfer = {
          id: `TRF-2026-${Math.floor(420 + state.stockTransfers.length + Math.random() * 400)}`,
          from: `${po.assignedCnfName} (${po.assignedCnfId})`,
          to: dealer ? `${dealer.name} (${dealer.id})` : po.distributorName,
          category: `${po.category} ${po.capacity}`,
          quantity: po.quantity,
          challan: finalChallan,
          vehicle: vehicleNumber,
          date: nowIso().slice(0, 10),
          status: nextStatus,
        };

        set({
          purchaseOrders: updatedPOs,
          cnfAgents: updatedCnf,
          stockTransfers: [newTransfer, ...state.stockTransfers],
          notifications: [
            {
              id: makeId('NTF'),
              title: `Shipment ${nextStatus}: ${poId}`,
              message: `${po.quantity} × ${po.capacity} assigned to ${vehicleNumber} (${finalChallan}).`,
              role: ROLES.DEALER,
              type: 'logistics',
              read: false,
              createdAt: nowIso(),
            },
            ...state.notifications,
          ],
          auditLogs: [
            {
              id: makeId('AUD'),
              timestamp: nowIso(),
              actor: `${cnfActor} (C&F Agent)`,
              module: 'C&F Dispatch',
              action: `Moved ${poId} to ${nextStatus} with vehicle ${vehicleNumber} & challan ${finalChallan}`,
              ip: '10.24.42.9',
            },
            ...state.auditLogs,
          ],
        });
      },

      confirmDealerDelivery: (poId, note) => {
        const state = get();
        const po = state.purchaseOrders.find((p) => p.id === poId);
        if (!po || po.status === 'Completed') return null;
        const actor = state.currentUser?.name || 'Authorized Dealer';

        const updatedPOs = state.purchaseOrders.map((p) =>
          p.id === poId
            ? {
                ...p,
                status: 'Completed',
                history: [
                  ...p.history,
                  {
                    status: 'Delivered',
                    at: nowIso(),
                    by: actor,
                    note: note || 'Cylinders physically verified & received.',
                  },
                  {
                    status: 'Completed',
                    at: nowIso(),
                    by: actor,
                    note: 'POD confirmed and stock credited.',
                  },
                ],
              }
            : p
        );

        const updatedDealers = state.dealers.map((d) => {
          if (d.id !== po.assignedDealerId) return d;
          if (po.poType === 'Empty Cylinders') {
            return { ...d, emptyStock: d.emptyStock + po.quantity };
          }
          if (po.category === 'Domestic') {
            return { ...d, domesticStock: d.domesticStock + po.quantity };
          }
          return { ...d, commercialStock: d.commercialStock + po.quantity };
        });

        const updatedDistributors = state.distributors.map((d) => {
          if (d.id !== po.distributorId) return d;
          if (po.poType === 'Empty Cylinders') {
            return {
              ...d,
              emptyStock: { ...d.emptyStock, [po.capacity]: (d.emptyStock[po.capacity] || 0) + po.quantity },
            };
          }
          return {
            ...d,
            filledStock: { ...d.filledStock, [po.capacity]: (d.filledStock[po.capacity] || 0) + po.quantity },
          };
        });

        const updatedTransfers = state.stockTransfers.map((t) =>
          t.challan === po.challanNumber ? { ...t, status: 'Confirmed' } : t
        );

        set({
          purchaseOrders: updatedPOs,
          dealers: updatedDealers,
          distributors: updatedDistributors,
          stockTransfers: updatedTransfers,
          auditLogs: [
            {
              id: makeId('AUD'),
              timestamp: nowIso(),
              actor: `${actor} (Dealer)`,
              module: 'Delivery Confirmation',
              action: `Confirmed receipt & POD for ${poId} (${po.quantity} units)`,
              ip: '10.24.51.8',
            },
            ...state.auditLogs,
          ],
        });
      },

      // ---------------- ADMIN MASTER CONFIG & NOTIFICATIONS ----------------
      addState: (payload) => {
        set((state) => ({
          states: [
            {
              code: payload.code.toUpperCase(),
              name: payload.name,
              zone: payload.zone,
              active: true,
              bottlingPlants: Number(payload.bottlingPlants || 1),
              cnfCount: Number(payload.cnfCount || 1),
              districts: (payload.districts || '').split(',').map((s) => s.trim()).filter(Boolean),
            },
            ...state.states,
          ],
        }));
      },

      toggleStateStatus: (code) => {
        set((state) => ({
          states: state.states.map((s) => (s.code === code ? { ...s, active: !s.active } : s)),
        }));
      },

      addProduct: (payload) => {
        set((state) => ({
          products: [
            {
              id: `PROD-${Date.now().toString().slice(-4)}`,
              sku: payload.sku,
              name: payload.name,
              category: payload.category,
              capacity: payload.capacity,
              tareWeightKg: Number(payload.tareWeightKg),
              valveType: payload.valveType,
              baseEmptyPrice: Number(payload.baseEmptyPrice),
              gstPercent: Number(payload.gstPercent),
              description: payload.description,
              active: true,
            },
            ...state.products,
          ],
        }));
      },

      updateTaxConfig: (newTaxConfig) => {
        set((state) => ({
          taxConfig: { ...state.taxConfig, ...newTaxConfig },
          auditLogs: [
            {
              id: makeId('AUD'),
              timestamp: nowIso(),
              actor: state.currentUser?.name || 'Super Admin',
              module: 'System Settings',
              action: 'Updated illustrative GST & handling fee parameters',
              ip: '10.24.18.4',
            },
            ...state.auditLogs,
          ],
        }));
      },

      sendNotification: ({ title, message, role }) => {
        set((state) => ({
          notifications: [
            {
              id: makeId('NTF'),
              title,
              message,
              role: role || 'all',
              type: 'announcement',
              read: false,
              createdAt: nowIso(),
            },
            ...state.notifications,
          ],
        }));
      },

      markNotificationRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        }));
      },

      markAllNotificationsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        }));
      },

      // ---------------- BHARAT FUEL CONSUMER REFILL BOOKING ----------------
      createRefillBooking: (payload) => {
        const state = get();
        const id = `BF${Math.floor(123460 + Math.random() * 870000)}`;
        const dealer = state.dealers.find((d) => d.state === payload.state) || state.dealers[0];
        const newBooking = {
          id,
          provider: payload.provider,
          consumerNumber: payload.consumerNumber || '17000482910451283',
          cylinderType: payload.cylinderType,
          state: payload.state,
          customerName: payload.customerName || 'Somen Pradhan',
          phone: payload.phone || '+91 98610 22310',
          address: payload.address || 'Bhubaneswar, Odisha',
          paymentMethod: payload.paymentMethod || 'UPI',
          amount: Number(payload.amount || 950),
          status: 'Out for Delivery',
          bookingTime: new Intl.DateTimeFormat('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }).format(new Date()),
          shortDate: new Intl.DateTimeFormat('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }).format(new Date()),
          expectedWindow: 'Today, 4:30 PM – 6:00 PM',
          assignedDealer: dealer?.name || 'Bharat Fuel Regional Partner',
          createdAt: nowIso(),
          timeline: [
            { label: 'Booked', time: 'Just now', done: true },
            { label: 'Processing', time: 'Confirmed', done: true },
            { label: 'Out for Delivery', time: 'Today, 4:30 PM – 6:00 PM', done: true, current: true },
            { label: 'Delivered', time: 'Pending Handover', done: false },
          ],
        };
        set({
          refillBookings: [newBooking, ...(state.refillBookings || [])],
        });
        return newBooking;
      },
    }),
    {
      name: 'vanguard_lpg_erp_v1',
      version: 3,
      merge: (persisted, current) => {
        const normalizeBooking = (b) => {
          const cleanId = b?.id?.startsWith('FG') ? `BF${b.id.slice(2)}` : b?.id;
          let cleanProvider = b?.provider || 'Bharat Fuel Domestic';
          if (cleanProvider === 'Indane' || cleanProvider === 'HP GAS') {
            cleanProvider = 'Bharat Fuel Domestic';
          } else if (cleanProvider === 'Bharatgas') {
            cleanProvider = 'Bharat Fuel Commercial';
          }
          return { ...b, id: cleanId, provider: cleanProvider };
        };
        const bookings =
          Array.isArray(persisted?.refillBookings) && persisted.refillBookings.length > 0
            ? persisted.refillBookings.map(normalizeBooking)
            : current.refillBookings;
        return {
          ...current,
          ...(persisted || {}),
          refillBookings: bookings,
          taxConfig: {
            ...current.taxConfig,
            ...(persisted?.taxConfig || {}),
          },
        };
      },
    }
  )
);

