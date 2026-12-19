# VanguardLPG — Gas Refilling & Distribution Management System (ERP)

An enterprise-grade multi-role LPG distribution, bottling, pricing, warehousing, and financial reconciliation frontend built with **React + Vite (JavaScript/JSX)**, **Tailwind CSS**, **Zustand**, **TanStack Table**, **TanStack Query**, **React Hook Form + Zod**, **Recharts**, and **jsPDF**.

> **Demonstration Disclaimer:** All pricing schedules, GST percentages, GSTIN/CIN numbers, payment gateway interactions, and stock balances in this frontend are illustrative demonstration data. Confirm business rules, tax rates, and statutory formats with your accounts and compliance teams prior to production backend integration.

---

## Architecture & Role Portals

1. **Public Website (`/`, `/about`, `/products`, `/network`, `/lpg-pricing`, `/become-distributor`, `/contact`)**
   - Industrial photography, state-wise daily LPG price highlights, empty cylinder bulk tier overview, and partner onboarding.
2. **Authentication & Distributor Registration (`/login`, `/register`, `/registration-status`, `/forgot-password`, `/reset-password`)**
   - 4-step distributor onboarding wizard with KYC metadata & simulated document upload, generating unique reference IDs (`REG-2026-XXXX`).
   - Instant role switcher for evaluating all 5 connected ERP portals.
3. **Super Admin (`/admin/*`)**
   - Distributor registration approval (issues unique `DIST-<STATE>-2026-XXXX` IDs), daily state-wise pricing updates (preserving historical PO snapshots), fixed/percentage discount rules, purchase order oversight, warehouse & product configuration, audit logs, and enterprise analytics.
4. **Distributor (`/distributor/*`)**
   - KPI overview, monthly expenditure charts, quick actions, real-time Purchase Order creation with locked price snapshots, dedicated Empty Cylinder bulk tier ordering (`1–49`, `50–99`, `100–199`, `200–499`, `500+`), multi-channel Payment Gateway demo, Invoice PDF/Print viewer, and shipment tracking.
5. **Accounts Department (`/accounts/*`)**
   - Dual-status payment tracking (Gateway Status vs. Internal Accounts Approval), payment proof verification, rejection with mandatory reason, reconciliation ledger, and automated Tax Invoice generation upon approval.
6. **C&F Agent (`/cnf/*`)**
   - Scoped depot warehouse inventory, assigned PO queue, dealer allocation, transport vehicle assignment, delivery challan generation, and stock transfer logs.
7. **Dealer (`/dealer/*`)**
   - Incoming shipment tracking, Proof-of-Delivery (POD) receipt confirmation that credits inventory and closes POs, and domestic/commercial/empty stock tracking.

---

## Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Configure environment (optional — defaults to mock mode)
cp .env.example .env

# 3. Start development server
npm run dev

# 4. Build for production
npm run build
```

---

## Connected Demo Workflow Walkthrough

1. **Distributor Registration:** Submit an application at `/register`, copy the `REG-2026-XXXX` reference, switch to **Super Admin** (`/admin/registrations`), and approve it to generate a `DIST-XX-2026-XXXX` ID.
2. **Daily Pricing & Snapshot Preservation:** Update a state rate in **Super Admin → Daily Pricing**, then inspect existing POs to confirm historical rates remain locked.
3. **Purchase Order → Payment → Invoice → Dispatch → POD:**
   - As **Distributor**, create a Purchase Order (or order Empty Cylinders under bulk tiers) and pay via the Payment Gateway modal.
   - Switch to **Accounts Dept.** (`/accounts/verifications`) and approve the payment — an invoice is generated automatically and the PO moves to `Assigned to C&F`.
   - Switch to **C&F Agent** (`/cnf/dispatch`), assign a dealer & vehicle, and dispatch with a Delivery Challan.
   - Switch to **Dealer** (`/dealer/dashboard`) and confirm receipt (POD) to complete the lifecycle.

---

## Backend Integration Guide

The UI interacts with data through `src/services/apiClient.js` and `src/store/useAppStore.js`.
- Set `VITE_USE_MOCK=false` and `VITE_API_BASE_URL=https://your-api.example.com/api/v1` in `.env`.
- Replace mock store persistence with server-issued JWT auth (HTTP-only cookies or Bearer interceptor on `httpClient` in `src/services/apiClient.js`) and connect real payment gateway webhooks on your backend.

