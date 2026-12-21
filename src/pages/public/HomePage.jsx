import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Box,
  CalendarCheck2,
  Clock,
  Flame,
  Headphones,
  PhoneCall,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ROLES } from '../../config/brand';
import { formatINR } from '../../utils/formatters';
import { TiltCard3D } from '../../components/ui/TiltCard3D';
import { InteractiveCylinder3D } from '../../components/common/InteractiveCylinder3D';

const PROVIDERS = [
  {
    id: 'Indane',
    title: 'Indane',
    sub: 'IndianOil LPG',
    tag: 'Most Popular',
    accent: 'text-[#EA580C]',
    ring: 'hover:border-[#EA580C]',
    bar: 'bg-gradient-to-r from-[#FB923C] to-[#EA580C]',
    badgeBg: 'bg-orange-50 border-orange-200 text-[#EA580C]',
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
    accent: 'text-[#16865C]',
    ring: 'hover:border-[#16865C]',
    bar: 'bg-[#16865C]',
    badgeBg: 'bg-emerald-50 border-emerald-200 text-[#16865C]',
  },
];

const CYLINDER_SPECS = {
  '14.2 kg': {
    title: '14.2 kg Domestic Steel Cylinder',
    badge: 'Household Standard',
    tare: '15.3 kg',
    gross: '29.5 kg',
    useCase: 'Home kitchens, apartments, and daily residential cooking.',
  },
  '19 kg': {
    title: '19 kg Commercial Cylinder',
    badge: 'Hospitality & Retail',
    tare: '19.2 kg',
    gross: '38.2 kg',
    useCase: 'Restaurants, hotels, bakeries, and commercial kitchens.',
  },
  '5 kg': {
    title: '5 kg Compact Cylinder',
    badge: 'Portable & Compact',
    tare: '7.4 kg',
    gross: '12.4 kg',
    useCase: 'Studio apartments, outdoor catering, and emergency backup.',
  },
};

export function HomePage() {
  const navigate = useNavigate();
  const { pricing, switchDemoRole } = useAppStore();
  const [selectedState, setSelectedState] = useState('Odisha');
  const [autoCycleRates, setAutoCycleRates] = useState(true);
  const [isRateHovered, setIsRateHovered] = useState(false);
  const [cylinder3DVariant, setCylinder3DVariant] = useState('14.2 kg');
  const [autoRotate3D, setAutoRotate3D] = useState(true);
  const [heroParallax, setHeroParallax] = useState({ x: 0, y: 0 });

  const statesList = useMemo(() => [...new Set(pricing.map((p) => p.state))], [pricing]);

  const stateTickerRows = useMemo(() => {
    return statesList.map((st) => {
      const dom14 = pricing.find((p) => p.state === st && p.category === 'Domestic' && p.capacity === '14.2 kg');
      const fallback = pricing.find((p) => p.state === st);
      const chosen = dom14 || fallback;
      return {
        state: st,
        capacity: chosen?.capacity || '14.2 kg',
        price: chosen?.referencePrice ?? 950,
        previousPrice: chosen?.previousPrice ?? chosen?.referencePrice ?? 950,
      };
    });
  }, [pricing, statesList]);

  useEffect(() => {
    if (!autoCycleRates || isRateHovered || stateTickerRows.length <= 1) return undefined;
    const timer = setInterval(() => {
      setSelectedState((prev) => {
        const idx = stateTickerRows.findIndex((r) => r.state === prev);
        const nextIdx = idx === -1 ? 0 : (idx + 1) % stateTickerRows.length;
        return stateTickerRows[nextIdx].state;
      });
    }, 2800);
    return () => clearInterval(timer);
  }, [autoCycleRates, isRateHovered, stateTickerRows]);

  const currentTicker = useMemo(
    () => stateTickerRows.find((r) => r.state === selectedState) || stateTickerRows[0],
    [stateTickerRows, selectedState]
  );

  const activeRate = useMemo(() => {
    const dom = pricing.find((p) => p.state === selectedState && p.category === 'Domestic' && p.capacity === '14.2 kg');
    const com = pricing.find((p) => p.state === selectedState && p.category === 'Commercial' && p.capacity === '19 kg');
    return {
      domestic: dom?.referencePrice ?? currentTicker?.price ?? 950,
      commercial: com?.referencePrice ?? 1850,
    };
  }, [pricing, selectedState, currentTicker]);

  const activeSpec = CYLINDER_SPECS[cylinder3DVariant];

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroParallax({ x: nx * 10, y: ny * 7 });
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
    <div className="bg-[#FDF7F1]">
      {/* ================= MOBILE ERGONOMIC HERO & QUICK ACTIONS (< md) ================= */}
      <section className="md:hidden bg-gradient-to-b from-[#101D30] via-[#13233A] to-[#172842] text-white px-4 pt-5 pb-7 space-y-5">
        {/* Greeting + Live Rate Pill */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-300 font-medium">Instant Doorstep LPG</p>
            <h1 className="font-heading font-extrabold text-2xl tracking-tight text-white">
              FlameGo Express
            </h1>
          </div>
          <Link
            to="/customer/dashboard"
            aria-label="Open Customer Dashboard"
            className="flex items-center gap-2 rounded-full bg-white/10 border border-white/15 pl-3 pr-1.5 py-1 text-xs font-semibold text-white"
          >
            <span className="tabular-nums">{currentTicker?.state?.slice(0, 2).toUpperCase()} {formatINR(currentTicker?.price)}</span>
            <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#FB923C] to-[#EA580C] flex items-center justify-center text-[11px] font-bold">
              FG
            </span>
          </Link>
        </div>

        {/* Thumb-Friendly Refill Action Card matching mobile layout */}
        <div className="rounded-3xl bg-white/[0.08] border border-white/15 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live Rate • {currentTicker?.state}
              </span>
              <h2 className="font-heading font-extrabold text-xl text-white leading-tight">
                Need Gas?
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Order a refill in seconds
              </p>
              <p className="text-sm font-bold text-[#FB923C] tabular-nums">
                {formatINR(currentTicker?.price)} <span className="text-[11px] font-normal text-slate-300">/ {currentTicker?.capacity || '14.2 kg'}</span>
              </p>
            </div>
            <div className="shrink-0 relative w-24 h-24 rounded-2xl bg-white/95 p-1.5 shadow-md overflow-hidden">
              <img
                src="/images/flamego-cylinder-studio.jpg"
                alt="14.2 kg LPG Cylinder"
                className="w-full h-full object-cover rounded-xl"
              />
              <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-[#101D30]/90 text-[9px] font-bold text-white">
                14.2 kg
              </span>
            </div>
          </div>

          <Link
            to="/book-refill"
            className="w-full min-h-12 rounded-2xl bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition-all active:scale-[0.99]"
          >
            <span>Request Refill</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 4-Tile Quick Actions Row */}
        <div className="space-y-3">
          <p className="font-heading font-bold text-sm text-white">Quick Actions</p>
          <div className="grid grid-cols-4 gap-2.5">
            {[
              { to: '/book-refill', label: 'Refill', icon: Flame },
              { to: '/track-order', label: 'Track', icon: Truck },
              { to: '/lpg-pricing', label: 'Prices', icon: Zap },
              { to: '/support', label: 'Support', icon: Headphones },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <div className="w-full aspect-square max-w-[68px] rounded-2xl bg-white/[0.08] border border-white/10 group-hover:border-[#FB923C] flex items-center justify-center text-[#FB923C] transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-200">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= CONCEPT 1: EXACT FLAMEGO HERO (DESKTOP / TABLET PRESERVED) ================= */}
      <div className="hidden md:block">
      <section
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setHeroParallax({ x: 0, y: 0 })}
        className="relative overflow-hidden bg-[#F3ECE4]"
      >
        {/* Full-Page Seamless Hero Stage */}
        <div className="relative lg:min-h-[calc(100vh-140px)] lg:max-h-[620px] flex flex-col justify-between">
          {/* Seamless Full-Height Right-Anchored Background Photo (masked left edge = zero vertical seam) */}
          <div
            aria-hidden="true"
            style={{
              transform: `translate3d(${(-heroParallax.x * 0.4).toFixed(1)}px, ${(-heroParallax.y * 0.4).toFixed(1)}px, 0)`,
              transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="absolute inset-0 pointer-events-none overflow-hidden"
          >
            <img
              src="/images/flamego-hero-marble.jpg"
              alt="Glossy red domestic LPG cylinder with brass valve on sunlit marble kitchen counter"
              style={{
                WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 28%, black 100%)',
                maskImage: 'linear-gradient(to right, transparent 0%, black 28%, black 100%)',
              }}
              className="h-full w-full object-cover object-[75%_center] lg:w-auto lg:min-w-[78%] lg:ml-auto lg:object-cover lg:object-right"
            />
            <div className="absolute inset-y-0 left-0 w-full lg:w-[54%] bg-gradient-to-r from-[#F3ECE4] via-[#F3ECE4]/90 via-46% to-transparent" />
          </div>

          <div className="relative max-w-7xl mx-auto w-full px-4 sm:px-8 pt-6 sm:pt-8 lg:pt-10 pb-10 sm:pb-12 flex-1 flex items-center">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-start w-full">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="lg:col-span-7 space-y-4 sm:space-y-5 max-w-2xl"
              >
                {/* Pill Badge matching Concept 1 */}
                <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/95 border border-slate-200/80 shadow-sm text-xs sm:text-sm font-semibold text-[#172033]">
                  <ShieldCheck className="w-4 h-4 text-[#16865C]" />
                  <span>India&apos;s Trusted LPG Service</span>
                </div>

                {/* Fluid Viewport-Scaled Headline */}
                <h1 className="font-heading font-extrabold text-[clamp(2.35rem,4.4vw,4rem)] leading-[1.06] tracking-tight text-[#172033]">
                  Refill your kitchen.
                  <br />
                  <span className="text-[#EA580C]">Reclaim</span> your time.
                </h1>

                {/* Fluid Viewport-Scaled Subtitle */}
                <p className="text-[clamp(1rem,1.28vw,1.2rem)] text-slate-700 leading-relaxed max-w-lg">
                  Book your LPG cylinder refill in just a few clicks and get it delivered at your doorstep.
                </p>

                {/* Scaled CTA Pill */}
                <div className="pt-1 flex flex-wrap items-center gap-3.5">
                  <Link
                    to="/book-refill"
                    className="inline-flex items-center gap-2.5 px-7 sm:px-8 py-3.5 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
                  >
                    <span>Book a Refill</span>
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </Link>

                  <Link
                    to="/lpg-pricing"
                    onMouseEnter={() => setIsRateHovered(true)}
                    onMouseLeave={() => setIsRateHovered(false)}
                    title="Auto-cycling state-wise LPG rates — click to view all states"
                    className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-white/95 border border-orange-200 text-sm sm:text-base font-semibold text-[#172033] hover:border-[#EA580C] shadow-sm min-w-[225px] justify-center overflow-hidden"
                  >
                    <span className="w-2 h-2 rounded-full bg-[#16865C] animate-pulse shrink-0" />
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={currentTicker?.state}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.16 }}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap text-[#172033]"
                      >
                        <span>
                          Today ({currentTicker?.state}
                          {currentTicker?.capacity !== '14.2 kg' ? ` • ${currentTicker?.capacity}` : ''}):
                        </span>
                        <strong className="text-[#EA580C] tabular-nums">
                          {formatINR(currentTicker?.price)}
                        </strong>
                      </motion.span>
                    </AnimatePresence>
                  </Link>
                </div>

                {/* 3-Step Horizontal Process Pill Bar placed cleanly below the Hero CTAs */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.1 }}
                  className="pt-3"
                >
                  <div className="bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-full shadow-elevated border border-orange-100/90 px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-2">
                    <Link to="/book-refill" className="flex items-center gap-2.5 group">
                      <span className="w-6 h-6 rounded-full bg-[#EA580C] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        1
                      </span>
                      <PhoneCall className="w-4 h-4 text-slate-700 shrink-0 group-hover:text-[#EA580C] transition-colors" />
                      <div className="text-xs font-semibold text-[#172033] leading-tight">
                        Choose Your
                        <br className="hidden xl:block" /> Provider
                      </div>
                    </Link>

                    <ArrowRight className="hidden sm:block w-4 h-4 text-[#EA580C] shrink-0" />

                    <Link to="/book-refill" className="flex items-center gap-2.5 group">
                      <span className="w-6 h-6 rounded-full bg-[#EA580C] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        2
                      </span>
                      <CalendarCheck2 className="w-4 h-4 text-slate-700 shrink-0 group-hover:text-[#EA580C] transition-colors" />
                      <div className="text-xs font-semibold text-[#172033] leading-tight">
                        Book Your
                        <br className="hidden xl:block" /> Refill
                      </div>
                    </Link>

                    <ArrowRight className="hidden sm:block w-4 h-4 text-[#EA580C] shrink-0" />

                    <Link to="/track-order" className="flex items-center gap-2.5 group">
                      <span className="w-6 h-6 rounded-full bg-[#EA580C] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        3
                      </span>
                      <Truck className="w-4 h-4 text-slate-700 shrink-0 group-hover:text-[#EA580C] transition-colors" />
                      <div className="text-xs font-semibold text-[#172033] leading-tight">
                        Get It Delivered
                        <br className="hidden xl:block" /> at Your Doorstep
                      </div>
                    </Link>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>

          {/* Subtle Bottom Orange Ribbon Wave */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 70"
            preserveAspectRatio="none"
            className="relative w-full h-10 sm:h-12 pointer-events-none block"
          >
            <path
              d="M0,70 L0,25 C240,60 480,52 740,30 C1020,8 1250,28 1440,44 L1440,70 Z"
              fill="#FDBA74"
              fillOpacity="0.45"
            />
            <path
              d="M0,70 L0,40 C220,65 440,58 700,38 C980,18 1230,38 1440,54 L1440,70 Z"
              fill="#F97316"
              fillOpacity="0.88"
            />
          </svg>
        </div>
      </section>

      {/* Concept 1 Bottom 4-Icon Trust Strip */}
      <section className="bg-white border-y border-orange-100/70 py-7">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <Link to="/book-refill" className="flex flex-col items-center gap-2 group">
            <ShieldCheck className="w-7 h-7 text-slate-700 stroke-[1.6] group-hover:text-[#EA580C] transition-colors" />
            <span className="text-xs sm:text-sm font-semibold text-[#172033]">Secure Payments</span>
          </Link>

          <Link to="/services" className="flex flex-col items-center gap-2 group">
            <Zap className="w-7 h-7 text-slate-700 stroke-[1.6] group-hover:text-[#EA580C] transition-colors" />
            <span className="text-xs sm:text-sm font-semibold text-[#172033]">Fast Delivery</span>
          </Link>

          <Link to="/track-order" className="flex flex-col items-center gap-2 group">
            <Clock className="w-7 h-7 text-slate-700 stroke-[1.6] group-hover:text-[#EA580C] transition-colors" />
            <span className="text-xs sm:text-sm font-semibold text-[#172033]">Track Your Order</span>
          </Link>

          <Link to="/support" className="flex flex-col items-center gap-2 group">
            <Headphones className="w-7 h-7 text-slate-700 stroke-[1.6] group-hover:text-[#EA580C] transition-colors" />
            <span className="text-xs sm:text-sm font-semibold text-[#172033]">24×7 Support</span>
          </Link>
        </div>
      </section>
      </div>

      {/* ================= OUT-OF-THE-BOX 3D SHOWCASE & PROVIDERS ================= */}
      {/* Choose Your Provider 3D Tilt Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C]">
              Step 01 • Instant Provider Selection
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#172033] mt-1">
              Choose Your LPG Provider
            </h2>
          </div>

          <div className="flex items-center gap-2 bg-white border border-orange-100 rounded-full px-3.5 py-1.5 shadow-sm text-xs">
            <span className="text-slate-500">State Rate:</span>
            <select
              value={selectedState}
              onChange={(e) => {
                setSelectedState(e.target.value);
                setAutoCycleRates(false);
              }}
              className="font-semibold text-[#172033] bg-transparent focus:outline-none"
            >
              {statesList.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <span className="font-bold text-[#EA580C] tabular-nums">{formatINR(activeRate.domestic)}</span>
            {!autoCycleRates && (
              <button
                type="button"
                onClick={() => setAutoCycleRates(true)}
                className="ml-1 px-2 py-0.5 rounded-full bg-orange-50 text-[#EA580C] font-semibold hover:bg-orange-100"
              >
                Auto
              </button>
            )}
          </div>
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
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-50/70 text-slate-600">
                {p.tag}
              </span>
              <div className={`w-12 h-12 rounded-full border flex items-center justify-center ${p.badgeBg}`}>
                <Flame className="w-6 h-6" />
              </div>
              <span className={`font-heading font-extrabold text-xl ${p.accent}`}>
                {p.title}
              </span>
              <span className="text-xs text-slate-500 font-medium">{p.sub}</span>
              <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#172033] group-hover:text-[#EA580C]">
                Book Now <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </TiltCard3D>
          ))}
        </div>
      </section>

      {/* Interactive WebGL 3D Cylinder Studio */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 pb-12">
        <div className="rounded-3xl bg-gradient-to-br from-[#101D30] via-[#16253C] to-[#1F1A1C] text-white border border-white/10 shadow-elevated overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 relative p-4 sm:p-6 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.20),transparent_68%)]">
              <InteractiveCylinder3D variant={cylinder3DVariant} autoRotate />
            </div>

            <div className="lg:col-span-6 p-6 sm:p-10 space-y-6">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-orange-200 border border-white/10">
                  {activeSpec.badge}
                </span>
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl mt-3">
                  {activeSpec.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                  {activeSpec.useCase}
                </p>
              </div>

              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-2">
                  Switch Cylinder Grade in 3D
                </p>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(CYLINDER_SPECS).map((grade) => (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => setCylinder3DVariant(grade)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all ${
                        cylinder3DVariant === grade
                          ? 'bg-gradient-to-r from-[#FB923C] to-[#EA580C] border-[#EA580C] text-white shadow-md'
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
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs sm:text-sm font-semibold shadow-md transition-all"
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

      {/* Bottom Multi-Role Portal Switcher Strip */}
      <section className="bg-[#101D30] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-9 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FB923C] mb-1">
              <Sparkles className="w-3.5 h-3.5" /> Connected 6-Role Platform
            </div>
            <h3 className="font-heading font-bold text-xl sm:text-2xl">
              From Doorstep Booking to Enterprise LPG Supply Chain.
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Explore the Customer portal or jump straight into any of the 5 connected ERP operations dashboards.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handlePortalJump(ROLES.CUSTOMER)}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white text-xs font-semibold shadow-sm"
            >
              Customer Dashboard
            </button>
            <button
              type="button"
              onClick={() => handlePortalJump(ROLES.DISTRIBUTOR)}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold"
            >
              Distributor ERP
            </button>
            <button
              type="button"
              onClick={() => handlePortalJump(ROLES.SUPER_ADMIN)}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold"
            >
              Super Admin
            </button>
            <button
              type="button"
              onClick={() => handlePortalJump(ROLES.CNF_AGENT)}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold"
            >
              C&amp;F Agent
            </button>
            <button
              type="button"
              onClick={() => handlePortalJump(ROLES.ACCOUNTS)}
              className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold"
            >
              Accounts Dept.
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
