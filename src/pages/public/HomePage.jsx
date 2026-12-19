import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Box,
  Building2,
  CheckCircle2,
  CreditCard,
  Flame,
  Gauge,
  Headphones,
  LayoutDashboard,
  MapPin,
  Radar,
  RotateCw,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Truck,
  Users,
  Warehouse,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import { useAppStore } from '../../store/useAppStore';
import { ROLES } from '../../config/brand';
import { formatINR } from '../../utils/formatters';
import { TiltCard3D } from '../../components/ui/TiltCard3D';
import { InteractiveCylinder3D } from '../../components/common/InteractiveCylinder3D';

const PROVIDERS = [
  { id: 'Indane', title: 'Indane', sub: 'IndianOil', badge: 'Popular' },
  { id: 'Bharatgas', title: 'Bharatgas', sub: 'BPCL', badge: 'Express' },
  { id: 'HP GAS', title: 'HP GAS', sub: 'HPCL', badge: 'Verified' },
];

const CYLINDER_GRADES = {
  '14.2 kg': {
    label: '14.2 kg Domestic',
    category: 'Domestic',
    tare: '15.3 kg',
    gross: '29.5 kg',
    tag: 'Household Standard',
  },
  '19 kg': {
    label: '19 kg Commercial',
    category: 'Commercial',
    tare: '19.2 kg',
    gross: '38.2 kg',
    tag: 'Business & Hotels',
  },
  '5 kg': {
    label: '5 kg Compact',
    category: 'Domestic',
    tare: '7.4 kg',
    gross: '12.4 kg',
    tag: 'Portable Supply',
  },
};

const ROLE_PORTALS = [
  { role: ROLES.CUSTOMER, title: 'Customer Portal', desc: '3-click booking, live order radar & safety checklist', icon: Flame },
  { role: ROLES.DISTRIBUTOR, title: 'Distributor ERP', desc: 'Locked POs, bulk empty cylinders & GST invoices', icon: Users },
  { role: ROLES.CNF_AGENT, title: 'C&F Logistics', desc: 'Warehouse stock, dealer allocation & challan dispatch', icon: Warehouse },
  { role: ROLES.DEALER, title: 'Dealer Agency', desc: 'Incoming shipments, POD confirmation & stock logs', icon: Store },
  { role: ROLES.ACCOUNTS, title: 'Accounts Dept.', desc: 'UTR verification, reconciliation & invoice issuance', icon: CreditCard },
  { role: ROLES.SUPER_ADMIN, title: 'Super Admin', desc: 'Daily state rates, KYC onboarding & audit governance', icon: ShieldCheck },
];

export function HomePage() {
  const navigate = useNavigate();
  const { pricing, priceHistory, switchDemoRole } = useAppStore();

  const [selectedProvider, setSelectedProvider] = useState('Indane');
  const [selectedState, setSelectedState] = useState('Odisha');
  const [cylinderGrade, setCylinderGrade] = useState('14.2 kg');
  const [autoRotate, setAutoRotate] = useState(true);
  const [trackQuery, setTrackQuery] = useState('FG123456');

  const statesList = useMemo(() => [...new Set(pricing.map((p) => p.state))], [pricing]);

  const activeRate = useMemo(() => {
    const gradeMeta = CYLINDER_GRADES[cylinderGrade];
    const match =
      pricing.find(
        (p) => p.state === selectedState && p.category === gradeMeta.category && p.capacity === cylinderGrade
      ) || pricing.find((p) => p.state === selectedState && p.category === gradeMeta.category);
    return match?.referencePrice ?? (cylinderGrade === '19 kg' ? 1850 : cylinderGrade === '5 kg' ? 365 : 950);
  }, [pricing, selectedState, cylinderGrade]);

  const handlePortalJump = (role) => {
    const user = switchDemoRole(role);
    if (user) {
      if (role === ROLES.CUSTOMER) navigate('/customer/dashboard');
      else if (role === ROLES.DISTRIBUTOR) navigate('/distributor/dashboard');
      else if (role === ROLES.SUPER_ADMIN) navigate('/admin/dashboard');
      else if (role === ROLES.CNF_AGENT) navigate('/cnf/dashboard');
      else if (role === ROLES.ACCOUNTS) navigate('/accounts/dashboard');
      else navigate('/dealer/dashboard');
    }
  };

  return (
    <div className="bg-[#F4F7FB]">
      {/* ================= HERO: OBSIDIAN 3D ENERGY STAGE ================= */}
      <section className="relative overflow-hidden bg-[#070D19] text-white border-b border-white/10">
        {/* Subtle Architectural Grid + Glowing Radial Aura */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:44px_44px]"
        />
        <div
          aria-hidden="true"
          className="absolute -top-24 right-[10%] w-[540px] h-[540px] rounded-full bg-[#F97316]/20 blur-[120px] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 left-[5%] w-[420px] h-[420px] rounded-full bg-[#2563EB]/15 blur-[110px] pointer-events-none"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: Bold Headline + Instant Booking Bar + Metrics */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/8 border border-white/15 text-xs font-semibold text-orange-200 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
                <span>Next-Gen 3D LPG Booking &amp; Supply Chain Platform</span>
              </div>

              <h1 className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-[58px] leading-[1.06] tracking-tight">
                Power Your Home.
                <br />
                <span className="bg-gradient-to-r from-[#FDBA74] via-[#F97316] to-[#EA580C] bg-clip-text text-transparent">
                  Refill in Seconds.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
                Book certified domestic or commercial LPG refills with real-time delivery radar, inspect cylinder grades in interactive 3D, or operate a multi-state C&amp;F distribution network.
              </p>

              {/* Floating Quick-Booking Bar right inside the Hero */}
              <div className="bg-white/8 backdrop-blur-xl border border-white/15 rounded-2xl p-3.5 space-y-3 max-w-xl shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {PROVIDERS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedProvider(p.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                          selectedProvider === p.id
                            ? 'bg-[#F97316] text-white shadow-sm'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {p.title}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <select
                      value={selectedState}
                      onChange={(e) => setSelectedState(e.target.value)}
                      aria-label="Select state"
                      className="bg-[#0F1A2E] border border-white/15 rounded-full px-3 py-1 text-xs font-semibold text-white"
                    >
                      {statesList.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <span className="font-bold text-[#FB923C] tabular-nums">{formatINR(activeRate)}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <Link
                    to={`/book-refill?provider=${encodeURIComponent(selectedProvider)}`}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white font-semibold text-sm shadow-lg shadow-orange-500/25 transition-all"
                  >
                    <span>Book {selectedProvider} ({cylinderGrade})</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/track-order"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition-colors"
                  >
                    <Radar className="w-4 h-4 text-[#FB923C]" />
                    <span>Track Order</span>
                  </Link>
                </div>
              </div>

              {/* Hero Telemetry Strip */}
              <div className="grid grid-cols-3 gap-4 pt-2 max-w-lg">
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold font-heading tabular-nums text-white">~90 min</p>
                  <p className="text-xs text-slate-400">Express Delivery Window</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold font-heading tabular-nums text-white">48,500+</p>
                  <p className="text-xs text-slate-400">Daily Cylinders Bottled</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold font-heading tabular-nums text-white">100%</p>
                  <p className="text-xs text-slate-400">BIS &amp; PESO Verified</p>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Interactive WebGL 3D Cylinder Hero Stage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-3xl bg-gradient-to-b from-white/[0.08] to-white/[0.02] border border-white/15 backdrop-blur-md p-4 sm:p-6 shadow-2xl">
                {/* Top HUD */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[11px] font-bold uppercase tracking-wider text-orange-200">
                    <Box className="w-3.5 h-3.5 text-[#FB923C]" />
                    Live 3D Stage • Drag to Rotate
                  </span>
                  <button
                    type="button"
                    onClick={() => setAutoRotate(!autoRotate)}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                      autoRotate
                        ? 'bg-[#F97316] border-[#F97316] text-white'
                        : 'bg-white/5 border-white/15 text-slate-300'
                    }`}
                  >
                    <RotateCw className="w-3 h-3" /> {autoRotate ? 'Spinning' : 'Paused'}
                  </button>
                </div>

                {/* Floating Spec Chip */}
                <div className="hidden sm:flex flex-col gap-1.5 absolute right-6 top-20 z-10 bg-[#080F1D]/85 backdrop-blur-md border border-white/15 rounded-2xl p-3 text-xs w-40 pointer-events-none">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400">Active Spec</span>
                  <span className="font-bold text-white">{CYLINDER_GRADES[cylinderGrade].tag}</span>
                  <div className="flex justify-between text-[11px] text-slate-300 pt-1 border-t border-white/10">
                    <span>Gross Wt</span>
                    <strong className="tabular-nums">{CYLINDER_GRADES[cylinderGrade].gross}</strong>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-300">
                    <span>Valve</span>
                    <strong>IS-8737</strong>
                  </div>
                </div>

                {/* Three.js 3D Cylinder */}
                <InteractiveCylinder3D variant={cylinderGrade} autoRotate={autoRotate} heightClass="h-[340px] sm:h-[400px]" />

                {/* Bottom Grade Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                  <div className="flex flex-wrap gap-1.5">
                    {Object.keys(CYLINDER_GRADES).map((grade) => (
                      <button
                        key={grade}
                        type="button"
                        onClick={() => setCylinderGrade(grade)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                          cylinderGrade === grade
                            ? 'bg-gradient-to-r from-[#FB923C] to-[#EA580C] border-[#F97316] text-white shadow-sm'
                            : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {grade}
                      </button>
                    ))}
                  </div>
                  <span className="text-xs font-bold text-[#FB923C] tabular-nums">
                    {selectedState}: {formatINR(activeRate)}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================= BENTO GRID INTERACTIVE SHOWCASE ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-14 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
              Interactive Platform Suite
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#172033] mt-1">
              Built for Effortless Refills &amp; Live Telemetry
            </h2>
          </div>
          <Link
            to="/customer/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101D30] hover:text-[#EA580C]"
          >
            <LayoutDashboard className="w-4 h-4" /> Open Customer Dashboard →
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Bento 1: Choose Provider 3D Tilt Cards */}
          <TiltCard3D className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-card flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-[#EA580C] text-xs font-bold">
                  <Zap className="w-3.5 h-3.5" /> 1-Click Provider Selection
                </span>
                <span className="text-xs text-slate-500">UPI • Cards • Net Banking</span>
              </div>
              <h3 className="font-heading font-extrabold text-xl text-[#172033]">
                Book Any National LPG Provider Instantly
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Pick your distributor brand, enter your 17-digit consumer ID, and lock today&apos;s delivery slot.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
              {PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => navigate(`/book-refill?provider=${encodeURIComponent(p.id)}`)}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-[#F97316] bg-slate-50/70 hover:bg-orange-50/50 text-left transition-all group"
                >
                  <div className="flex items-center justify-between mb-2">
                    <Flame className="w-5 h-5 text-[#F97316]" />
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                      {p.badge}
                    </span>
                  </div>
                  <p className="font-heading font-bold text-base text-[#172033] group-hover:text-[#EA580C]">
                    {p.title}
                  </p>
                  <p className="text-[11px] text-slate-500">{p.sub}</p>
                </button>
              ))}
            </div>
          </TiltCard3D>

          {/* Bento 2: Live Order Radar */}
          <TiltCard3D className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-card flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-[#16865C] text-xs font-bold">
                  <Radar className="w-3.5 h-3.5" /> Live Order Radar
                </span>
                <span className="text-xs font-mono font-bold text-[#172033]">#FG123456</span>
              </div>
              <h3 className="font-heading font-extrabold text-xl text-[#172033]">
                Real-Time Doorstep Tracking
              </h3>
              <p className="text-xs text-slate-500">
                Track consumer refills, distributor purchase orders, or KYC registration references in real time.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate(`/track-order?id=${encodeURIComponent(trackQuery)}`);
              }}
              className="mt-5 space-y-3"
            >
              <div className="flex items-center gap-2 p-1.5 rounded-full border border-slate-200 bg-slate-50">
                <Search className="w-4 h-4 text-slate-400 ml-2.5 shrink-0" />
                <input
                  value={trackQuery}
                  onChange={(e) => setTrackQuery(e.target.value)}
                  placeholder="Enter FG123456 or PO-2026-1041"
                  className="flex-1 min-w-0 text-xs font-mono bg-transparent focus:outline-none text-[#172033]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-[#101D30] hover:bg-[#EA580C] text-white text-xs font-semibold transition-colors"
                >
                  Track →
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
                <span>Booked → Processing → Out for Delivery</span>
                <span className="font-semibold text-[#16865C]">ETA ~25m</span>
              </div>
            </form>
          </TiltCard3D>

          {/* Bento 3: Live State Price Sparkline */}
          <TiltCard3D className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-card flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                  <TrendingUp className="w-3.5 h-3.5" /> 7-Day State Rate Index
                </span>
                <h3 className="font-heading font-extrabold text-lg text-[#172033] mt-1">
                  Transparent Daily Pricing
                </h3>
              </div>
              <Link to="/lpg-pricing" className="text-xs font-semibold text-[#EA580C] hover:underline shrink-0">
                Explore Rates →
              </Link>
            </div>

            <div className="h-36 w-full mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={priceHistory}>
                  <defs>
                    <linearGradient id="homePriceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F97316" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v) => formatINR(v)} />
                  <Area type="monotone" dataKey="OdishaDom" name="Odisha 14.2kg" stroke="#EA580C" strokeWidth={2.5} fill="url(#homePriceGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </TiltCard3D>

          {/* Bento 4: Industrial Quality & Bottling Visual Card (Using crisp industrial photos, NO kitchen background!) */}
          <TiltCard3D className="lg:col-span-7 bg-[#101D30] text-white border border-white/10 rounded-3xl p-6 sm:p-7 shadow-elevated grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-6 space-y-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FB923C]">
                <Gauge className="w-3.5 h-3.5" /> Automated Bottling &amp; Safety
              </span>
              <h3 className="font-heading font-extrabold text-xl leading-snug">
                Precision Valve Inspection &amp; C&amp;F Logistics
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Every cylinder passes electronic weigh-scale filling, hydro-testing, and valve seal verification before reaching our C&amp;F depots.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  to="/services"
                  className="px-4 py-2 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-semibold transition-colors"
                >
                  Our Services →
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors"
                >
                  Become Distributor
                </Link>
              </div>
            </div>

            <div className="sm:col-span-6 grid grid-cols-2 gap-3">
              <img
                src="/images/bottling-plant.jpg"
                alt="Automated LPG bottling plant carousel"
                className="w-full h-36 object-cover rounded-2xl border border-white/15"
              />
              <img
                src="/images/valves-inspection.jpg"
                alt="Precision brass LPG cylinder valve inspection"
                className="w-full h-36 object-cover rounded-2xl border border-white/15"
              />
            </div>
          </TiltCard3D>
        </div>
      </section>

      {/* ================= 6-ROLE ECOSYSTEM SECTION ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-16 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-[#EA580C]">
            <Sparkles className="w-3.5 h-3.5" /> Unified 6-Role Platform
          </span>
          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#172033]">
            Launch Any Live Portal in One Click
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Connected Zustand state links customer bookings, distributor POs, accounts verification, C&amp;F dispatch, and dealer POD.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ROLE_PORTALS.map((item) => {
            const Icon = item.icon;
            return (
              <TiltCard3D
                key={item.role}
                as="button"
                onClick={() => handlePortalJump(item.role)}
                className="bg-white border border-slate-200 hover:border-[#F97316] rounded-2xl p-5 text-left shadow-card hover:shadow-elevated flex items-start gap-4 group"
              >
                <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-100 text-[#EA580C] flex items-center justify-center shrink-0 group-hover:bg-[#F97316] group-hover:text-white transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading font-bold text-sm text-[#172033]">{item.title}</h3>
                    <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#EA580C] group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      </section>
    </div>
  );
}
