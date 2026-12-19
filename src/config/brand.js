export const BRAND = {
  name: import.meta.env.VITE_COMPANY_NAME || 'FlameGo LPG Distribution Ltd.',
  shortName: import.meta.env.VITE_COMPANY_SHORT || 'FlameGo',
  tagline: "India's Trusted LPG Service & Distribution ERP",
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL || 'support@flamego.in',
  supportPhone: import.meta.env.VITE_SUPPORT_PHONE || '+91 1800 202 4890',
  hqAddress: 'Plot 42, Industrial Energy Park, Chandaka, Bhubaneswar, Odisha 751024',
  gstinDemo: '21AAACV9012K1Z5 (Demo)',
  cinDemo: 'U23209OD2018PLC028491 (Demo)',
  taxConfig: {
    domesticGstPercent: 5,
    commercialGstPercent: 18,
    emptyCylinderGstPercent: 18,
    handlingChargePerCylinder: 12,
  },
  disclaimer:
    'Demonstration figures only. Pricing, tax rates, and regulatory references shown in this interface are illustrative demo data and must be verified against official company & statutory schedules prior to production deployment.',
};

export const ROLES = {
  CUSTOMER: 'customer',
  SUPER_ADMIN: 'super_admin',
  DISTRIBUTOR: 'distributor',
  CNF_AGENT: 'cnf_agent',
  DEALER: 'dealer',
  ACCOUNTS: 'accounts',
};

export const ROLE_META = {
  [ROLES.CUSTOMER]: {
    label: 'Customer',
    shortLabel: 'Customer',
    homePath: '/customer/dashboard',
    badgeColor: 'bg-red-50 text-[#DC2626] border border-red-200',
    description: 'Book LPG cylinder refills, track live delivery & manage bookings',
  },
  [ROLES.SUPER_ADMIN]: {
    label: 'Super Admin',
    shortLabel: 'Admin',
    homePath: '/admin/dashboard',
    badgeColor: 'bg-navy-900 text-white',
    description: 'Platform governance, pricing, discounts, approvals & system audits',
  },
  [ROLES.DISTRIBUTOR]: {
    label: 'Distributor',
    shortLabel: 'Distributor',
    homePath: '/distributor/dashboard',
    badgeColor: 'bg-orange-100 text-orange-800 border border-orange-200',
    description: 'Purchase orders, daily state pricing, empty cylinders & payments',
  },
  [ROLES.CNF_AGENT]: {
    label: 'C&F Agent',
    shortLabel: 'C&F Agent',
    homePath: '/cnf/dashboard',
    badgeColor: 'bg-blue-100 text-blue-800 border border-blue-200',
    description: 'Warehouse inventory, dealer allocation, dispatch & delivery challans',
  },
  [ROLES.DEALER]: {
    label: 'Dealer',
    shortLabel: 'Dealer',
    homePath: '/dealer/dashboard',
    badgeColor: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
    description: 'Assigned orders, incoming shipments, stock & delivery confirmation',
  },
  [ROLES.ACCOUNTS]: {
    label: 'Accounts Dept.',
    shortLabel: 'Accounts',
    homePath: '/accounts/dashboard',
    badgeColor: 'bg-purple-100 text-purple-800 border border-purple-200',
    description: 'Payment verification, reconciliation, rejections & invoice issuance',
  },
};

