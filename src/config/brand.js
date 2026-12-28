export const BRAND = {
  name: import.meta.env.VITE_COMPANY_NAME || 'Bharat Fuel (Trinetra Petroleum Pvt. Ltd.)',
  shortName: import.meta.env.VITE_COMPANY_SHORT || 'Bharat Fuel',
  parentCompany: 'Trinetra Petroleum Private Limited',
  websiteUrl: 'https://www.bharatfuel.co.in/',
  tagline: 'Private LPG Bottling, Domestic, Commercial, Industrial & ALDS Network',
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL || 'info@trinetrapetroleum.com',
  altEmail: 'bharatfuel@trinetrapetroleum.com',
  gmailSupport: 'trinetrapetroleumlpg@gmail.com',
  supportPhone: import.meta.env.VITE_SUPPORT_PHONE || '+91-8929858040',
  complaintPhone: '+91-8906942207',
  officePinAddress: 'Kolkata, Pin: 700136, India',
  officeHours: 'Mon – Sat: 09:00 AM to 07:00 PM (Sun: Off Day)',
  hqAddress:
    'Trinetra Petroleum Private Limited (Bharat Fuel), Poddar Court, Room No. 551, 5th Floor, Gate No. 1, Rabindranath Sarani, Kolkata – 700001',
  odishaAddress:
    'Trinetra Petroleum Pvt. Ltd. (Bharat Fuel), Esplanade 3rd Floor, Room No. 304, Rasulgarh, Bhubaneswar – 751010 (Odisha)',
  gstinDemo: '21AAACV9012K1Z5 (Demo)',
  cinDemo: 'U23209OD2018PLC028491 (Demo)',
  taxConfig: {
    domesticGstPercent: 5,
    commercialGstPercent: 18,
    emptyCylinderGstPercent: 18,
    handlingChargePerCylinder: 12,
  },
  disclaimer:
    'Demonstration figures only. Pricing, tax rates, and regulatory references shown in this interface are illustrative demo data and must be verified against official Bharat Fuel / statutory schedules prior to production deployment.',
};

export const BHARAT_FUEL_CATALOG = {
  businessDivisions: [
    {
      title: 'Domestic LPG Supply',
      sizes: '4 kg, 6 kg, 10 kg, 12 kg, 14.2 kg & 15 kg',
      summary:
        'Instant domestic LPG connection with minimal documentation, tamper-proof seal verification, and doorstep delivery through authorized Bharat Fuel distributors.',
    },
    {
      title: 'Hotel & Commercial Supply',
      sizes: '17 kg, 21 kg, 19 kg & 33 kg',
      summary:
        'High calorific value and high propane content cylinders tailored for hotels, restaurants, catering businesses, sweet shops, and hospitals.',
    },
    {
      title: 'Industrial LPG Supply',
      sizes: '43 kg, 47 kg & LOT/VOT Systems',
      summary:
        'Heavy-capacity industrial & specialty gaseous solutions engineered with Liquid Off-Take (LOT) / Vapour Off-Take (VOT) systems and strict safety compliance.',
    },
    {
      title: 'Auto LPG Dispensing Stations (ALDS)',
      sizes: '40–50% Savings vs Petrol',
      summary:
        'Clean automotive LPG dispensing station franchises backed by Trinetra Petroleum technical guidance, branding support, and station staff training.',
    },
    {
      title: 'Pipeline & Bulk Marketing',
      sizes: 'Parallel Marketing & Auto LPG',
      summary:
        'Chain of TPPL LPG blending plants supplying bulk LPG to parallel marketers, packed cylinder stations, and commercial manifold networks.',
    },
    {
      title: 'Bottling Plants & Joint Ventures',
      sizes: 'India, Bangladesh & Nepal',
      summary:
        'Private LPG bottling carousels for rapid refills, plant leasing for private/public players, and turnkey JV bottling plant construction (including Bengaluru, Odisha & UP).',
    },
  ],

  bottlingPlants: [
    {
      name: 'Bottling Plant Address (Odisha)',
      address: 'Plot No.: 556, Village - Brahmanara, P.O.: Baripada, Tehsil: Baripada Sadar, Dist: Mayurbhanj, Odisha',
    },
    {
      name: 'Bangalore Bottling Plant Address (Karnataka)',
      address: 'Plot No - Sy. No. 20/1, Taluk - Shiddlagatta, Village/Town: Devaganahalli Jangamakote, District: Chikkaballapura, State: Karnataka',
    },
    {
      name: 'New Plant Address (Uttar Pradesh)',
      address: 'Khaitian No: 0034, Ghat No: 111, 112, 113, 114, 115 & 116, Village: Inguri, Tehsil: Bhartana, Dist: Itawa (Etawah), State: UP, Pin: 206001',
    },
  ],

  corporateOffices: [
    {
      label: 'Corporate Office (Kolkata)',
      address: 'Trinetra Petroleum Private Limited (Bharat Fuel), Poddar Court, Room No. 551, 5th Floor, Gate No. 1, Rabindranath Sarani, Kolkata – 700001.',
    },
  ],

  stateOffices: [
    { state: 'Odisha', address: 'Trinetra Petroleum Pvt. Ltd. (Bharat Fuel), Esplanade 3rd Floor, Room No. 304, Rasulgarh, Bhubaneswar - 751010 (Odisha)' },
    { state: 'Jharkhand', address: 'Trinetra Petroleum Pvt. Ltd. (Bharat Fuel), Flat No. 309, 3rd Floor, Estate Plaza, Behind Mangala Tower, Kantatoli Chaka, Ranchi - 834001 (Jharkhand)' },
    { state: 'Bihar', address: 'Trinetra Petroleum Pvt. Ltd. (Bharat Fuel), 5th Floor, 504, Shiva Laxmi Plaza, Main Road, Kankarbagh, Patna - 800020 (Bihar)' },
    { state: 'Uttar Pradesh', address: 'Trinetra Petroleum Pvt. Ltd. (Bharat Fuel), C-69, Sikarwar Tower, 3rd Floor, Vibhuti Khand, Gomti Nagar, Lucknow - 226010 (U.P.)' },
    { state: 'Assam', address: 'Trinetra Petroleum Pvt. Ltd. (Bharat Fuel), Room No. 3, 1st Floor, Prag Plaza, Bhangagarh, G.S. Road, Guwahati - 781005' },
    { state: 'Rajasthan', address: 'Trinetra Petroleum Pvt. Ltd. (Bharat Fuel), 107, 1st Floor, Ok Plus Building, Opposite Sanjivani Hospital, Above IndusInd Bank, Vivek Vihar Metro Station, Jaipur, Rajasthan - 302019' },
    { state: 'Tamil Nadu', address: 'Trinetra Petroleum Pvt. Ltd. (Bharat Fuel), No. 33, Jawaharlal Nehru Salai, Ekkattuthangal, Chennai - 600032 (Landmark - Ambal Nagar Bus Stop near Sangeetha Mobiles)' },
    { state: 'Karnataka', address: '52/1, 301 Bharat Fuel, 3rd Main Road, 3rd Floor, G. Ramiah Road, Mathikere, Bangalore, Karnataka - 560054' },
    { state: 'Hyderabad', address: 'Trinetra Petroleum Pvt. Ltd. (Bharat Fuel), Prajay Corporate House, Unit No/Room No - 301, Chikoti Garden, Begumpet, Near Prakash Nagar Metro Station, Hyderabad, Pin No - 500016' },
  ],

  franchiseModels: [
    {
      role: 'Dealer Franchise',
      space: '200 sq. ft. godown / office (owned or rented)',
      investment: '₹4 – 6 / 5 – 7 Lakhs',
      regFee: '₹1,00,000',
      gst: '18%',
      totalWithGst: '₹1,18,000',
      pesoRequired: 'Agency operates under PESO safety norms',
      benefits: 'Zero security deposit, lifetime free company transport, branding & marketing support, staff training',
    },
    {
      role: 'Distributor Franchise',
      space: '~3,000 sq. ft. land for 4,000 kg godown',
      investment: '₹8 – 10 Lakhs',
      regFee: '₹2,00,000',
      gst: '18%',
      totalWithGst: '₹2,36,000',
      pesoRequired: 'PESO godown license required (full guidance provided)',
      benefits: 'Zero security deposit, lifetime free company transport, periodic digital campaigns & local marketing',
    },
    {
      role: 'C&F Agent (CNFA)',
      space: '3,000 – 4,000 sq. ft. PESO-licensed godown',
      investment: '₹25 – 30 / 30 – 40 Lakhs',
      regFee: '₹3,00,000',
      gst: '18%',
      totalWithGst: '₹3,54,000',
      pesoRequired: 'Mandatory PESO license & distribution experience preferred',
      benefits: 'Zero security deposit, lifetime free company transport, hub allocation & full staff grooming sessions',
    },
  ],

  operatingStatesList: [
    'Odisha',
    'West Bengal',
    'Bihar',
    'Jharkhand',
    'Uttar Pradesh',
    'Rajasthan',
    'North East (Assam)',
    'Karnataka',
    'Tamil Nadu',
    'Telangana',
  ],

  socialLinks: [
    { label: 'Facebook', url: 'https://www.facebook.com/trinetrapetroleum' },
    { label: 'Instagram', url: 'https://www.instagram.com/fuelbharat/' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/company/bharatfuel' },
    { label: 'YouTube', url: 'https://www.youtube.com/@BharatFuel' },
    { label: 'X', url: 'https://x.com/fuel_bharat' },
  ],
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
    description: 'Book Bharat Fuel LPG refills, track live delivery & manage bookings',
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
