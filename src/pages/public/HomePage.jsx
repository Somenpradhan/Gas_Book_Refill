import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Box,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Flame,
  Headphones,
  LayoutDashboard,
  MapPin,
  PlayCircle,
  RotateCw,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ROLES } from '../../config/brand';
import { formatINR } from '../../utils/formatters';
import { Button, Modal } from '../../components/ui/Primitives';
import { TiltCard3D } from '../../components/ui/TiltCard3D';
import { InteractiveCylinder3D } from '../../components/common/InteractiveCylinder3D';

const PROVIDERS = [
  {
    id: 'Indane',
    title: 'Indane',
    sub: 'IndianOil LPG',
    tag: 'Most Popular',
    accent: 'text-[#DC2626]',
    ring: 'hover:border-[#DC2626]',
    bar: 'bg-[#DC2626]',
    badgeBg: 'bg-rose-50 border-rose-200 text-[#DC2626]',
  },
  {
    id: 'Bharatgas',
    title: 'Bharatgas',
    sub: 'BPCL LPG',
    tag: 'Express Slot',
    accent: 'text-[#1D4ED8]',
    ring: 'hover:border-[#1D4ED8]',
    bar: 'bg-[#1D4ED8]',
    badgeBg: 'bg-blue-50 border-blue-200 text-[#1D4ED8]',
  },
  {
    id: 'HP GAS',
    title: 'HP GAS',
    sub: 'Hindustan Petroleum',
    tag: 'Verified Supply',
    accent: 'text-[#0F766E]',
    ring: 'hover:border-[#0F766E]',
    bar: 'bg-[#0F766E]',
    badgeBg: 'bg-teal-50 border-teal-200 text-[#0F766E]',
  },
];

const CYLINDER_SPECS = {
  '14.2 kg': {
    title: '14.2 kg Domestic Steel Cylinder',
    badge: 'Household Standard',
    tare: '15.3 kg',
    gross: '29.5 kg',
    valve: 'IS 8737 Self-Closing Brass Valve',
    useCase: 'Home kitchens, apartments, and daily residential cooking.',
  },
  '19 kg': {
    title: '19 kg Commercial Cylinder',
    badge: 'Hospitality & Retail',
    tare: '19.2 kg',
    gross: '38.2 kg',
    valve: 'High-Flow Commercial Pin-Index Valve',
    useCase: 'Restaurants, hotels, bakeries, and commercial cloud kitchens.',
  },
  '5 kg': {
    title: '5 kg Compact Cylinder',
    badge: 'Portable & Compact',
    tare: '7.4 kg',
    gross: '12.4 kg',
    valve: 'IS 8737 Compact Safety Valve',
    useCase: 'Studio apartments, outdoor catering, and emergency backup.',
  },
};

export function HomePage() {
  const navigate = useNavigate();
  const { pricing, switchDemoRole } = useAppStore();
  const [watchOpen, setWatchOpen] = useState(false);
  const [quickTrackId, setQuickTrackId] = useState('FG123456');
  const [selectedState, setSelectedState] = useState('Odisha');
  const [cylinder3DVariant, setCylinder3DVariant] = useState('14.2 kg');
  const [autoRotate3D, setAutoRotate3D] = useState(true);
  const [heroParallax, setHeroParallax] = useState({ x: 0, y: 0 });

  const statesList = useMemo(() => [...new Set(pricing.map((p) => p.state))], [pricing]);

  const activeRate = useMemo(() => {
    const dom = pricing.find((p) => p.state === selectedState && p.category === 'Domestic' && p.capacity === '14.2 kg');
    const com = pricing.find((p) => p.state === selectedState && p.category === 'Commercial' && p.capacity === '19 kg');
    return {
      domestic: dom?.referencePrice ?? 950,
      commercial: com?.referencePrice ?? 1850,
    };
  }, [pricing, selectedState]);

  const activeSpec = CYLINDER_SPECS[cylinder3DVariant];

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroParallax({ x: nx * 12, y: ny * 8 });
  };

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
    <div className="bg-[#FDF8F7]">
      {/* Screen 1: Concept 1 FlameGo Hero featuring User's Sunlit Marble Kitchen Photo + 3D Parallax */}
      <section
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setHeroParallax({ x: 0, y: 0 })}
        className="relative overflow-hidden bg-[#F7F1EB] border-b border-rose-100/70"
      >
        {/* User's Uploaded Kitchen & Glossy Red LPG Cylinder Image with subtle 3D depth parallax */}
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${(-heroParallax.x).toFixed(1)}px, ${(-heroParallax.y).toFixed(1)}px, 0) scale(1.03)`,
            transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="absolute inset-0 pointer-events-none"
        >
          <img
            src="/images/flamego-hero-kitchen.jpg"
            alt="Glossy red domestic LPG cylinder on sunlit marble kitchen counter"
            className="w-full h-full object-cover object-right"
          />
          {/* Clean left-only warm fade so the right-side red cylinder & brass valve stay 100% sharp */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#F9F4EE] via-[#F9F4EE]/85 via-42% to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 pt-10 sm:pt-14 pb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-8 min-h-[430px] sm:min-h-[480px]">
            {/* Left Hero Content */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-5 self-center"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-rose-200/80 shadow-sm text-xs font-semibold text-[#111827]">
                <span className="w-2 h-2 rounded-full bg-[#16865C] animate-pulse" />
                <span>India&apos;s Trusted LPG Refill &amp; 3D Supply Platform</span>
              </div>

              <h1 className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] tracking-tight text-[#111827]">
                Refill your
                <br />
                LPG Cylinder
                <br />
                <span className="text-[#DC2626]">in Just a Few Clicks</span>
              </h1>

              <p className="text-base sm:text-lg font-medium text-slate-700 max-w-md">
                Safe. Fast. Reliable — doorstep LPG delivery and multi-role enterprise distribution.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/book-refill"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold text-sm shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
                >
                  <span>Book a Refill</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => setWatchOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/90 hover:bg-white border border-slate-200 text-[#111827] hover:text-[#DC2626] font-semibold text-sm shadow-sm transition-all"
                >
                  <PlayCircle className="w-5 h-5 text-[#DC2626]" />
                  <span>Watch How</span>
                </button>

                <Link
                  to="/customer/dashboard"
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-xs sm:text-sm font-semibold text-[#111827] hover:text-[#DC2626]"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>My Dashboard</span>
                </Link>
              </div>
            </motion.div>

            {/* Right Floating 3D-Depth Live Rate Card (placed low-center-left of the cylinder so cylinder remains unobstructed!) */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className="lg:col-span-6 flex justify-start lg:justify-center items-end"
            >
              <TiltCard3D className="bg-white/92 backdrop-blur-md border border-white/80 rounded-2xl p-4 shadow-elevated w-full max-w-[270px] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#DC2626]">
                    <Zap className="w-3.5 h-3.5" /> Live Rate
                  </span>
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    aria-label="Select state for live LPG rate"
                    className="text-xs font-semibold bg-rose-50 border border-rose-200 rounded-full px-2.5 py-0.5 text-[#111827]"
                  >
                    {statesList.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] text-slate-500 block">14.2 kg</span>
                    <span className="text-base font-extrabold font-heading text-[#111827] tabular-nums">
                      {formatINR(activeRate.domestic)}
                    </span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] text-slate-500 block">19 kg</span>
                    <span className="text-base font-extrabold font-heading text-[#111827] tabular-nums">
                      {formatINR(activeRate.commercial)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1 text-[#16865C] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Express Slot
                  </span>
                  <Link to="/lpg-pricing" className="font-semibold text-[#DC2626] hover:underline">
                    All States →
                  </Link>
                </div>
              </TiltCard3D>
            </motion.div>
          </div>

          {/* 3-Column Feature + Quick-Track Bar */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white/95 backdrop-blur-md border border-rose-100 rounded-2xl p-4 shadow-card">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#DC2626] flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#111827]">Fast Delivery</p>
                  <p className="text-[11px] text-slate-500">Within Hours</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#DC2626] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#111827]">100% Secure</p>
                  <p className="text-[11px] text-slate-500">UPI &amp; Cards</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#DC2626] flex items-center justify-center shrink-0">
                  <Headphones className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#111827]">24x7 Support</p>
                  <p className="text-[11px] text-slate-500">Live Assistance</p>
                </div>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate(`/track-order?id=${encodeURIComponent(quickTrackId)}`);
              }}
              className="lg:col-span-5 bg-white/95 backdrop-blur-md border border-rose-100 rounded-2xl p-3 shadow-card flex items-center gap-2"
            >
              <Search className="w-4 h-4 text-slate-400 ml-2 shrink-0" />
              <input
                value={quickTrackId}
                onChange={(e) => setQuickTrackId(e.target.value)}
                placeholder="Track Order ID (e.g. FG123456)"
                className="flex-1 min-w-0 text-xs sm:text-sm font-mono bg-transparent focus:outline-none text-[#111827]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#111318] hover:bg-[#DC2626] text-white text-xs font-semibold transition-colors shrink-0"
              >
                Track Now
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Choose Your Provider with 3D Perspective Tilt Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 space-y-6">
        <div className="text-center space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#DC2626]">
            Instant Selection
          </span>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#111827]">
            Choose Your Provider
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Hover &amp; select any LPG provider below to jump directly into booking.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {PROVIDERS.map((p) => (
            <TiltCard3D
              key={p.id}
              as="button"
              onClick={() => navigate(`/book-refill?provider=${encodeURIComponent(p.id)}`)}
              className={`bg-white border border-slate-200 ${p.ring} rounded-2xl p-6 shadow-card hover:shadow-elevated flex flex-col items-center justify-center gap-2.5 group text-center`}
            >
              <span className={`absolute top-0 inset-x-0 h-1 ${p.bar}`} />
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {p.tag}
              </span>
              <div className={`w-12 h-12 rounded-full border flex items-center justify-center ${p.badgeBg}`}>
                <Flame className="w-6 h-6" />
              </div>
              <span className={`font-heading font-extrabold text-xl ${p.accent}`}>
                {p.title}
              </span>
              <span className="text-xs text-slate-500 font-medium">{p.sub}</span>
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#111827] group-hover:text-[#DC2626]">
                Book Now <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </TiltCard3D>
          ))}
        </div>
      </section>

      {/* Interactive WebGL 3D Cylinder Studio Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 pb-12">
        <div className="rounded-3xl bg-gradient-to-br from-[#111318] via-[#191C24] to-[#231518] text-white border border-white/10 shadow-elevated overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            {/* 3D WebGL Canvas */}
            <div className="lg:col-span-6 relative p-4 sm:p-6 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.18),transparent_68%)]">
              <div className="flex items-center justify-between px-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FCA5A5]">
                  <Box className="w-3.5 h-3.5 text-[#EF4444]" /> Interactive 3D Model (Drag to Rotate 360°)
                </span>
                <button
                  type="button"
                  onClick={() => setAutoRotate3D(!autoRotate3D)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                    autoRotate3D
                      ? 'bg-[#DC2626] border-[#DC2626] text-white'
                      : 'bg-white/5 border-white/15 text-slate-300'
                  }`}
                >
                  <RotateCw className="w-3 h-3" /> {autoRotate3D ? 'Auto-Spin On' : 'Auto-Spin Off'}
                </button>
              </div>
              <InteractiveCylinder3D variant={cylinder3DVariant} autoRotate={autoRotate3D} />
            </div>

            {/* 3D Variant Controls & Specs */}
            <div className="lg:col-span-6 p-6 sm:p-10 space-y-6">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-[#FCA5A5] border border-white/10">
                  {activeSpec.badge}
                </span>
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl mt-3">
                  {activeSpec.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                  {activeSpec.useCase}
                </p>
              </div>

              {/* Cylinder Grade Switcher */}
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-2">
                  Inspect Cylinder Grade in 3D
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(CYLINDER_SPECS).map((grade) => (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => setCylinder3DVariant(grade)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                        cylinder3DVariant === grade
                          ? 'bg-[#DC2626] border-[#DC2626] text-white shadow-md'
                          : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {grade}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[10px] text-slate-400 block">Tare Weight</span>
                  <span className="text-sm font-bold tabular-nums">{activeSpec.tare}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[10px] text-slate-400 block">Gross Weight</span>
                  <span className="text-sm font-bold tabular-nums">{activeSpec.gross}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[10px] text-slate-400 block">Valve</span>
                  <span className="text-[11px] font-semibold leading-tight block mt-0.5">BIS Brass</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/book-refill"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-semibold shadow-md transition-colors"
                >
                  Book This Cylinder <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full border border-white/20 text-white hover:bg-white/10 text-xs sm:text-sm font-semibold transition-colors"
                >
                  Full Specifications
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Interactive Action Tiles */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <TiltCard3D className="rounded-2xl bg-white border border-slate-200 hover:border-[#DC2626]">
            <Link to="/book-refill" className="p-4 flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#DC2626] flex items-center justify-center shrink-0">
                <CalendarCheck2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#111827] group-hover:text-[#DC2626]">Book Refill</p>
                <p className="text-[11px] text-slate-500">14.2 kg &amp; 19 kg slots</p>
              </div>
            </Link>
          </TiltCard3D>

          <TiltCard3D className="rounded-2xl bg-white border border-slate-200 hover:border-[#DC2626]">
            <Link to="/track-order" className="p-4 flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#DC2626] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#111827] group-hover:text-[#DC2626]">Track Delivery</p>
                <p className="text-[11px] text-slate-500">Live 4-stage timeline</p>
              </div>
            </Link>
          </TiltCard3D>

          <TiltCard3D className="rounded-2xl bg-white border border-slate-200 hover:border-[#DC2626]">
            <Link to="/register" className="p-4 flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#DC2626] flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#111827] group-hover:text-[#DC2626]">Become Distributor</p>
                <p className="text-[11px] text-slate-500">Apply &amp; get DIST ID</p>
              </div>
            </Link>
          </TiltCard3D>

          <TiltCard3D className="rounded-2xl bg-white border border-slate-200 hover:border-[#DC2626]">
            <Link to="/lpg-pricing" className="p-4 flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#DC2626] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#111827] group-hover:text-[#DC2626]">State LPG Rates</p>
                <p className="text-[11px] text-slate-500">Daily price &amp; trends</p>
              </div>
            </Link>
          </TiltCard3D>
        </div>
      </section>

      {/* Bottom Dark Strip ("Smart Choice. Safe Home.") with 1-click Role Portals */}
      <section className="bg-[#111318] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-9 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#EF4444] mb-1">
              <Sparkles className="w-3.5 h-3.5" /> Multi-Role Access
            </div>
            <h3 className="font-heading font-bold text-xl sm:text-2xl">
              Smart Choice. Safe Home.
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Jump directly into the Customer portal or any of the 5 connected LPG Distribution ERP dashboards.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handlePortalJump(ROLES.CUSTOMER)}
              className="px-4 py-2 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-semibold transition-colors"
            >
              Customer Dashboard
            </button>
            <button
              type="button"
              onClick={() => handlePortalJump(ROLES.DISTRIBUTOR)}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold transition-colors"
            >
              Distributor ERP
            </button>
            <button
              type="button"
              onClick={() => handlePortalJump(ROLES.SUPER_ADMIN)}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold transition-colors"
            >
              Super Admin
            </button>
            <button
              type="button"
              onClick={() => handlePortalJump(ROLES.CNF_AGENT)}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold transition-colors"
            >
              C&amp;F Agent
            </button>
            <button
              type="button"
              onClick={() => handlePortalJump(ROLES.ACCOUNTS)}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold transition-colors"
            >
              Accounts Dept.
            </button>
          </div>
        </div>
      </section>

      {/* Watch How Modal */}
      <Modal
        open={watchOpen}
        onClose={() => setWatchOpen(false)}
        title="How FlameGo Works in 3 Simple Steps"
        size="md"
        footer={
          <Button
            variant="primary"
            className="bg-[#DC2626] border-[#DC2626] hover:bg-[#B91C1C] rounded-full"
            onClick={() => {
              setWatchOpen(false);
              navigate('/book-refill');
            }}
          >
            Book a Refill Now →
          </Button>
        }
      >
        <div className="space-y-3.5 text-sm">
          <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-100">
            <p className="font-bold text-[#111827]">1. Choose Provider &amp; Enter 17-Digit Consumer Number</p>
            <p className="text-xs text-slate-600 mt-1">Pick Indane, Bharatgas, or HP GAS and select 14.2 kg Domestic or 19 kg Commercial.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-100">
            <p className="font-bold text-[#111827]">2. Instant Secure Payment</p>
            <p className="text-xs text-slate-600 mt-1">Pay via UPI, Net Banking, or Card and receive your #FG tracking ID immediately.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-100">
            <p className="font-bold text-[#111827]">3. Live Tracking &amp; Doorstep Delivery</p>
            <p className="text-xs text-slate-600 mt-1">Follow your cylinder from Booked → Processing → Out for Delivery → Delivered.</p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
