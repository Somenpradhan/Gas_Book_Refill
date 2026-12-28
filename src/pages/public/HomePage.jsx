import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Box,
  Building2,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Factory,
  Flame,
  Fuel,
  Headphones,
  PhoneCall,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Truck,
  Warehouse,
  Zap,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { ROLES } from '../../config/brand';
import { formatINR } from '../../utils/formatters';
import { TiltCard3D } from '../../components/ui/TiltCard3D';
import { InteractiveCylinder3D } from '../../components/common/InteractiveCylinder3D';

const BHARAT_FUEL_OFFERINGS = [
  {
    id: 'Domestic Supply',
    title: 'Domestic LPG Supply',
    sub: '4 kg, 6 kg, 10 kg, 12 kg, 14.2 kg & 15 kg',
    desc: 'Instant home gas connection with minimal documentation, tamper-proof seal verification, and doorstep delivery.',
    tag: 'For Domestic',
    cta: 'Book Domestic Refill',
    to: '/book-refill?provider=Bharat+Fuel+Domestic',
    icon: Flame,
    accent: 'text-[#EA580C]',
    ring: 'hover:border-[#EA580C]',
    bar: 'bg-gradient-to-r from-[#FB923C] to-[#EA580C]',
    badgeBg: 'bg-orange-50 border-orange-200 text-[#EA580C]',
  },
  {
    id: 'Commercial Supply',
    title: 'Hotel & Commercial Supply',
    sub: '17 kg, 19 kg, 21 kg & 33 kg Cylinders',
    desc: 'High calorific value and high-propane LPG solutions built for hotels, restaurants, catering & hospitals.',
    tag: 'For Hotel & Retail',
    cta: 'Book Commercial Order',
    to: '/book-refill?provider=Bharat+Fuel+Commercial',
    icon: Building2,
    accent: 'text-[#1D4ED8]',
    ring: 'hover:border-[#1D4ED8]',
    bar: 'bg-[#1D4ED8]',
    badgeBg: 'bg-blue-50 border-blue-200 text-[#1D4ED8]',
  },
  {
    id: 'Industrial Supply',
    title: 'Industrial Gas Supply',
    sub: '43 kg, 47 kg & LOT / VOT Systems',
    desc: 'Heavy-capacity industrial & specialty gaseous solutions with Liquid Off-Take (LOT) & Vapour Off-Take setups.',
    tag: 'For Industrial',
    cta: 'Explore Industrial Spec',
    to: '/book-refill?provider=Bharat+Fuel+Industrial',
    icon: Factory,
    accent: 'text-[#16865C]',
    ring: 'hover:border-[#16865C]',
    bar: 'bg-[#16865C]',
    badgeBg: 'bg-emerald-50 border-emerald-200 text-[#16865C]',
  },
  {
    id: 'ALDS Auto Gas',
    title: 'Auto LPG Stations (ALDS)',
    sub: '40–50% Fuel Cost Savings vs Petrol',
    desc: 'Clean automotive LPG dispensing station network with Trinetra Petroleum branding, technical setup & staff training.',
    tag: 'Auto LPG Network',
    cta: 'Explore ALDS Program',
    to: '/services',
    icon: Fuel,
    accent: 'text-[#EA580C]',
    ring: 'hover:border-[#EA580C]',
    bar: 'bg-gradient-to-r from-[#FB923C] to-[#EA580C]',
    badgeBg: 'bg-orange-50 border-orange-200 text-[#EA580C]',
  },
  {
    id: 'Pipeline & Bulk',
    title: 'Pipeline & Bulk TPPL',
    sub: 'Parallel Marketing & Manifold Supply',
    desc: 'Chain of TPPL blending plants supplying bulk LPG to parallel marketers, packed cylinder stations & manifolds.',
    tag: 'Bulk Blending',
    cta: 'View Supply Network',
    to: '/network',
    icon: Truck,
    accent: 'text-[#1D4ED8]',
    ring: 'hover:border-[#1D4ED8]',
    bar: 'bg-[#1D4ED8]',
    badgeBg: 'bg-blue-50 border-blue-200 text-[#1D4ED8]',
  },
  {
    id: 'Bottling & JV',
    title: 'Bottling Plants & Joint Ventures',
    sub: 'India, Bangladesh & Nepal',
    desc: 'Modern refilling carousels, plant leasing for private/public players, government tenders & turnkey JV plants.',
    tag: 'Plant Leasing & JV',
    cta: 'Franchise & JV Criteria',
    to: '/become-distributor',
    icon: Warehouse,
    accent: 'text-[#16865C]',
    ring: 'hover:border-[#16865C]',
    bar: 'bg-[#16865C]',
    badgeBg: 'bg-emerald-50 border-emerald-200 text-[#16865C]',
  },
];

const HERO_CYLINDER_VARIANTS = [
  {
    id: 'commercial',
    src: '/images/bharat-fuel-hero-commercial.jpg',
    alt: 'Glossy red Bharat Fuel commercial LPG cylinder with indigo-purple protective collar on sunlit marble counter',
  },
  {
    id: 'industrial',
    src: '/images/bharat-fuel-hero-industrial.jpg',
    alt: 'Glossy burnt-orange Bharat Fuel industrial LPG cylinder with top handwheel valve on sunlit marble counter',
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
  const [heroCylinderIdx, setHeroCylinderIdx] = useState(0);
  const [activeOfferingIdx, setActiveOfferingIdx] = useState(0);
  const offeringsTrackRef = useRef(null);

  const [maxOfferingStep, setMaxOfferingStep] = useState(3);

  useEffect(() => {
    const updateVisibleCount = () => {
      const visible = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1;
      setMaxOfferingStep(Math.max(0, BHARAT_FUEL_OFFERINGS.length - visible));
    };
    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount);
    return () => window.removeEventListener('resize', updateVisibleCount);
  }, []);

  const scrollToOffering = (targetIdx) => {
    const wrapped =
      targetIdx < 0 ? maxOfferingStep : targetIdx > maxOfferingStep ? 0 : targetIdx;
    setActiveOfferingIdx(wrapped);
    const track = offeringsTrackRef.current;
    const cardEl = track?.children?.[wrapped];
    if (track && cardEl) {
      track.scrollTo({
        left: cardEl.offsetLeft - track.offsetLeft,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    const rollTimer = setInterval(() => {
      setHeroCylinderIdx((prev) => (prev + 1) % HERO_CYLINDER_VARIANTS.length);
    }, 3200);
    return () => clearInterval(rollTimer);
  }, []);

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
      {/* ================= CONCEPT 1: EXACT FLAMEGO HERO (DESKTOP + MOBILE UNIFIED) ================= */}
      <section
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setHeroParallax({ x: 0, y: 0 })}
        className="relative overflow-hidden bg-gradient-to-b from-[#F5EFE8] via-[#EFE1D2] to-[#EADACA]"
      >
        {/* Full-Page Seamless Hero Stage */}
        <div className="relative min-h-[595px] md:min-h-[calc(100vh-140px)] lg:max-h-[620px] flex flex-col justify-between">
          {/* ONE Unified Background Layer with rolling cylinder variants */}
          <div
            aria-hidden="true"
            style={{
              transform: `translate3d(${(-heroParallax.x * 0.4).toFixed(1)}px, ${(-heroParallax.y * 0.4).toFixed(1)}px, 0)`,
              transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="absolute inset-0 pointer-events-none overflow-hidden"
          >
            {/* Mobile unified bottom-anchored sunlit scene seamlessly feathered into top wall */}
            {HERO_CYLINDER_VARIANTS.map((variant, idx) => (
              <img
                key={`mob-${variant.id}`}
                src={variant.src}
                alt=""
                style={{
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 20%, rgba(0,0,0,0.92) 36%, black 50%, black 100%)',
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 20%, rgba(0,0,0,0.92) 36%, black 50%, black 100%)',
                  opacity: heroCylinderIdx === idx ? 1 : 0,
                  transition: 'opacity 750ms ease-in-out',
                }}
                className="md:hidden absolute inset-x-0 bottom-0 h-[395px] sm:h-[430px] w-full object-cover object-[84%_bottom]"
              />
            ))}

            {/* Desktop/Tablet full-height right-anchored sunlit scene */}
            {HERO_CYLINDER_VARIANTS.map((variant, idx) => (
              <img
                key={variant.id}
                src={variant.src}
                alt={variant.alt}
                style={{
                  WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 28%, black 100%)',
                  maskImage: 'linear-gradient(to right, transparent 0%, black 28%, black 100%)',
                  opacity: heroCylinderIdx === idx ? 1 : 0,
                  transition: 'opacity 750ms ease-in-out',
                }}
                className="hidden md:block absolute inset-y-0 right-0 h-full w-full object-cover object-[75%_center] lg:w-auto lg:min-w-[78%] lg:object-cover lg:object-right"
              />
            ))}
            <div className="hidden md:block absolute inset-y-0 left-0 w-full lg:w-[54%] bg-gradient-to-r from-[#EFE1D2] via-[#EFE1D2]/90 via-46% to-transparent" />
          </div>

          <div className="relative max-w-7xl mx-auto w-full px-4 sm:px-8 pt-4 sm:pt-8 lg:pt-10 pb-[230px] md:pb-12 flex-1 flex items-start md:items-center">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-start w-full">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="lg:col-span-7 space-y-3 sm:space-y-5 max-w-2xl"
              >
                {/* Pill Badge matching Concept 1 */}
                <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full bg-white/95 border border-slate-200/80 shadow-sm text-xs sm:text-sm font-semibold text-[#172033]">
                  <ShieldCheck className="w-4 h-4 text-[#16865C]" />
                  <span>India&apos;s Trusted LPG Service</span>
                </div>

                {/* Fluid Viewport-Scaled Headline */}
                <h1 className="font-heading font-extrabold text-[2.05rem] sm:text-[clamp(2.35rem,4.4vw,4rem)] leading-[1.08] tracking-tight text-[#172033]">
                  Refill your kitchen.
                  <br />
                  <span className="text-[#EA580C]">Reclaim</span> your time.
                </h1>

                {/* Fluid Viewport-Scaled Subtitle */}
                <p className="text-sm sm:text-[clamp(1rem,1.28vw,1.2rem)] text-slate-700 leading-relaxed max-w-lg">
                  Book your LPG cylinder refill in just a few clicks and get it delivered at your doorstep.
                </p>

                {/* Scaled CTA Pill */}
                <div className="pt-0.5 flex flex-wrap items-center gap-2.5 sm:gap-3.5">
                  <Link
                    to="/book-refill"
                    className="inline-flex items-center justify-center gap-2 px-5 sm:px-8 py-3 sm:py-3.5 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white font-semibold text-sm sm:text-base shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
                  >
                    <span>Book a Refill</span>
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </Link>

                  <Link
                    to="/lpg-pricing"
                    onMouseEnter={() => setIsRateHovered(true)}
                    onMouseLeave={() => setIsRateHovered(false)}
                    title="Auto-cycling state-wise LPG rates — click to view all states"
                    className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 sm:py-3.5 rounded-full bg-white/95 border border-orange-200 text-xs sm:text-base font-semibold text-[#172033] hover:border-[#EA580C] shadow-sm sm:min-w-[225px] justify-center overflow-hidden"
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

                {/* 3-Step Horizontal Process Pill Bar placed cleanly inside hero on tablet/desktop */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.1 }}
                  className="hidden md:block pt-3"
                >
                  <div className="bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-full shadow-elevated border border-orange-100/90 px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-2">
                    <Link to="/book-refill" className="flex items-center gap-2.5 group">
                      <span className="w-6 h-6 rounded-full bg-[#EA580C] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                        1
                      </span>
                      <PhoneCall className="w-4 h-4 text-slate-700 shrink-0 group-hover:text-[#EA580C] transition-colors" />
                      <div className="text-xs font-semibold text-[#172033] leading-tight">
                        Choose LPG
                        <br className="hidden xl:block" /> Service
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
              fill  ="#F97316"
              fillOpacity="0.88"
            />
          </svg>
        </div>
      </section>

      {/* Mobile 3-Step Bar (below hero wave so hero image + cylinder stay 100% unified & unobstructed) */}
      <div className="md:hidden bg-[#FDF7F1] px-4 pt-4 pb-1">
        <div className="bg-white rounded-2xl shadow-sm border border-orange-100/90 px-4 py-3 grid grid-cols-3 gap-2 text-center">
          <Link to="/book-refill" className="flex flex-col items-center gap-1.5 group">
            <span className="w-6 h-6 rounded-full bg-[#EA580C] text-white text-xs font-bold flex items-center justify-center tabular-nums">
              1
            </span>
            <span className="text-[11px] font-semibold text-[#172033] leading-tight">
              Choose Service
            </span>
          </Link>
          <Link to="/book-refill" className="flex flex-col items-center gap-1.5 group">
            <span className="w-6 h-6 rounded-full bg-[#EA580C] text-white text-xs font-bold flex items-center justify-center tabular-nums">
              2
            </span>
            <span className="text-[11px] font-semibold text-[#172033] leading-tight">
              Book Refill
            </span>
          </Link>
          <Link to="/track-order" className="flex flex-col items-center gap-1.5 group">
            <span className="w-6 h-6 rounded-full bg-[#EA580C] text-white text-xs font-bold flex items-center justify-center tabular-nums">
              3
            </span>
            <span className="text-[11px] font-semibold text-[#172033] leading-tight">
              Fast Delivery
            </span>
          </Link>
        </div>
      </div>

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

      {/* ================= OUT-OF-THE-BOX 3D SHOWCASE & PROVIDERS ================= */}
      {/* Choose Your Bharat Fuel Private LPG Service 3D Tilt Cards (First 3 + Click-to-Scroll Carousel) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C]">
              Step 01 • Instant Private LPG Services (Trinetra Petroleum Pvt. Ltd.)
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#172033] mt-1">
              Choose Your Bharat Fuel LPG Offering
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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

            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollToOffering(activeOfferingIdx - 1)}
                aria-label="Scroll previous LPG offerings"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-[#EA580C] text-[#172033] hover:text-[#EA580C] shadow-sm flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToOffering(activeOfferingIdx + 1)}
                aria-label="Scroll next LPG offerings"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-[#EA580C] text-[#172033] hover:text-[#EA580C] shadow-sm flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={offeringsTrackRef}
          onScroll={(e) => {
            const track = e.currentTarget;
            const firstCard = track.children?.[0];
            if (!firstCard) return;
            const stepWidth = firstCard.getBoundingClientRect().width + 20;
            if (stepWidth > 0) {
              const approxIdx = Math.min(
                maxOfferingStep,
                Math.max(0, Math.round(track.scrollLeft / stepWidth))
              );
              if (approxIdx !== activeOfferingIdx) setActiveOfferingIdx(approxIdx);
            }
          }}
          className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {BHARAT_FUEL_OFFERINGS.map((p) => {
            const Icon = p.icon;
            return (
              <TiltCard3D
                key={p.id}
                as="button"
                onClick={() => navigate(p.to)}
                className={`shrink-0 w-[86%] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)] snap-start bg-white border border-slate-200 ${p.ring} rounded-2xl p-6 shadow-card hover:shadow-elevated flex flex-col items-center justify-between gap-2.5 group text-center`}
              >
                <span className={`absolute top-0 inset-x-0 h-1 ${p.bar}`} />
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-orange-50/70 text-slate-600">
                  {p.tag}
                </span>
                <div className={`w-12 h-12 rounded-full border flex items-center justify-center ${p.badgeBg}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className={`font-heading font-extrabold text-xl ${p.accent}`}>
                  {p.title}
                </span>
                <span className="text-xs text-slate-700 font-semibold">{p.sub}</span>
                <p className="text-xs text-slate-500 leading-relaxed">{p.desc}</p>
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#172033] group-hover:text-[#EA580C]">
                  {p.cta} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </TiltCard3D>
            );
          })}
        </div>

        {/* Clickable scroll indicators to jump smoothly across the 6 Bharat Fuel offerings */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {Array.from({ length: maxOfferingStep + 1 }, (_, step) => (
            <button
              key={step}
              type="button"
              onClick={() => scrollToOffering(step)}
              aria-label={`Scroll to offering view ${step + 1}`}
              className={`h-2 rounded-full transition-all ${
                activeOfferingIdx === step
                  ? 'w-7 bg-[#EA580C]'
                  : 'w-2 bg-orange-200 hover:bg-orange-300'
              }`}
            />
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
              From Doorstep Refills to Bharat Fuel Enterprise LPG Supply Chain.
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
