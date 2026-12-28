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
    num: '01',
    shortLabel: 'Domestic',
    title: 'Domestic LPG Supply',
    image: '/images/bharat-fuel-hero-marble.jpg',
    imagePos: 'object-[84%_center]',
    specBadge: 'Tamper-Proof BIS Seal',
    chips: ['4 kg', '6 kg', '10 kg', '12 kg', '14.2 kg', '15 kg'],
    desc: 'Instant home gas connection with minimal documentation and doorstep delivery via authorized distributors.',
    tag: 'For Domestic',
    rateKey: 'domestic',
    metricTag: 'Refill Rate',
    cta: 'Book Refill',
    to: '/book-refill?provider=Bharat+Fuel+Domestic',
    icon: Flame,
    accent: 'text-[#EA580C]',
    ring: 'hover:border-[#EA580C]/60',
    badgeBg: 'bg-orange-50 border-orange-200 text-[#EA580C]',
  },
  {
    id: 'Commercial Supply',
    num: '02',
    shortLabel: 'Commercial',
    title: 'Hotel & Commercial Supply',
    image: '/images/bharat-fuel-hero-commercial.jpg',
    imagePos: 'object-[84%_center]',
    specBadge: 'High-Propane BTU Grade',
    chips: ['17 kg', '19 kg', '21 kg', '33 kg'],
    desc: 'High calorific value LPG cylinders engineered for hotels, restaurants, catering & commercial kitchens.',
    tag: 'For Hotel & Retail',
    rateKey: 'commercial',
    metricTag: 'Commercial Rate',
    cta: 'Order Now',
    to: '/book-refill?provider=Bharat+Fuel+Commercial',
    icon: Building2,
    accent: 'text-[#1D4ED8]',
    ring: 'hover:border-[#1D4ED8]/60',
    badgeBg: 'bg-blue-50 border-blue-200 text-[#1D4ED8]',
  },
  {
    id: 'Industrial Supply',
    num: '03',
    shortLabel: 'Industrial',
    title: 'Industrial Gas Supply',
    image: '/images/bharat-fuel-hero-industrial.jpg',
    imagePos: 'object-[84%_center]',
    specBadge: 'LOT & VOT Manifold Ready',
    chips: ['43 kg', '47 kg', 'LOT System', 'VOT System'],
    desc: 'Heavy-capacity industrial & specialty gaseous solutions built for continuous plant operations & strict safety.',
    tag: 'For Industrial',
    metricValue: '43–47 kg',
    metricTag: 'Heavy Duty Spec',
    cta: 'Book Industrial',
    to: '/book-refill?provider=Bharat+Fuel+Industrial',
    icon: Factory,
    accent: 'text-[#16865C]',
    ring: 'hover:border-[#16865C]/60',
    badgeBg: 'bg-emerald-50 border-emerald-200 text-[#16865C]',
  },
  {
    id: 'ALDS Auto Gas',
    num: '04',
    shortLabel: 'Auto LPG (ALDS)',
    title: 'Auto LPG Stations (ALDS)',
    image: '/images/distribution-terminal.jpg',
    imagePos: 'object-center',
    specBadge: 'Clean Automotive Fuel',
    chips: ['40–50% Savings', 'Station Franchise', 'Branding'],
    desc: 'Auto TPPL dispensing station franchises backed by technical setup guidance, branding & staff training.',
    tag: 'Auto LPG Network',
    metricValue: 'Save 40–50%',
    metricTag: 'vs Petrol Cost',
    cta: 'Explore ALDS',
    to: '/services',
    icon: Fuel,
    accent: 'text-[#EA580C]',
    ring: 'hover:border-[#EA580C]/60',
    badgeBg: 'bg-orange-50 border-orange-200 text-[#EA580C]',
  },
  {
    id: 'Pipeline & Bulk',
    num: '05',
    shortLabel: 'Bulk TPPL',
    title: 'Pipeline & Bulk TPPL',
    image: '/images/valves-inspection.jpg',
    imagePos: 'object-center',
    specBadge: 'TPPL Blending Network',
    chips: ['Bulk Blending', 'Parallel Marketing', 'Manifolds'],
    desc: 'Chain of TPPL blending plants supplying bulk LPG to parallel marketers, packed stations & industrial buyers.',
    tag: 'Bulk Supply',
    metricValue: '9 States',
    metricTag: 'C&F Depot Reach',
    cta: 'View Network',
    to: '/network',
    icon: Truck,
    accent: 'text-[#1D4ED8]',
    ring: 'hover:border-[#1D4ED8]/60',
    badgeBg: 'bg-blue-50 border-blue-200 text-[#1D4ED8]',
  },
  {
    id: 'Bottling & JV',
    num: '06',
    shortLabel: 'Plants & JV',
    title: 'Bottling Plants & Joint Ventures',
    image: '/images/bottling-plant.jpg',
    imagePos: 'object-center',
    specBadge: 'Automated Carousel Plants',
    chips: ['Zero Security Deposit', 'Plant Leasing', 'Turnkey JV'],
    desc: 'Modern refilling carousels, plant leasing for private/public players, tenders & turnkey JV plants across South Asia.',
    tag: 'Plant Leasing & JV',
    metricValue: 'Zero Deposit',
    metricTag: 'Free Transport',
    cta: 'Partner Criteria',
    to: '/become-distributor',
    icon: Warehouse,
    accent: 'text-[#16865C]',
    ring: 'hover:border-[#16865C]/60',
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

const TANK_MATERIALS = [
  {
    id: 'carbon_steel',
    label: 'Carbon Steel',
    grade: 'IS 3196 Powder Coat',
    tareFactor: 0.98,
    wallMm: '2.9 mm',
    pressureBar: '16.9 Bar',
  },
  {
    id: 'ss316l',
    label: 'SS 316L Stainless',
    grade: '316L Anti-Corrosion Alloy',
    tareFactor: 1.06,
    wallMm: '3.4 mm',
    pressureBar: '24.5 Bar',
  },
  {
    id: 'crmo_alloy',
    label: 'Cr-Mo Alloy',
    grade: 'Cr-Mo Heavy Thermal Vessel',
    tareFactor: 1.12,
    wallMm: '4.1 mm',
    pressureBar: '32.0 Bar',
  },
  {
    id: 'composite',
    label: 'Composite Fiber',
    grade: 'Type-IV Polymer Matrix',
    tareFactor: 0.54,
    wallMm: '4.8 mm FRP',
    pressureBar: '20.0 Bar',
  },
];

const TANK_DURATIONS = [
  {
    id: 'short',
    label: '7–30 Days',
    sub: 'Transit / Dispatch',
    structureName: 'Protective Collar Ring',
    extraTareKg: 0,
  },
  {
    id: 'depot',
    label: '3–12 Months',
    sub: 'Extended Depot',
    structureName: 'Indigo Barrier Shroud + Ribs',
    extraTareKg: 1.8,
  },
  {
    id: 'long',
    label: '12+ Months',
    sub: 'Bulk Reserve',
    structureName: 'Exposed Manifold + Twin Ribs',
    extraTareKg: 4.2,
  },
];

const TANK_MEDIA = [
  { id: 'Commercial Propane LPG', label: 'Commercial Propane LPG', valve: 'BIS Self-Closing Brass' },
  { id: 'Industrial LOT Fuel Gas', label: 'Industrial LOT Fuel Gas', valve: 'Liquid Off-Take (LOT) Wheel' },
  { id: 'Industrial VOT Fuel Gas', label: 'Industrial VOT Fuel Gas', valve: 'Vapour Off-Take (VOT) Manifold' },
  { id: 'High-Purity Clean Gas', label: 'High-Purity Clean Gas', valve: 'SS 316L Sealed Isolation Valve' },
];

const WEIGHT_PRESETS = [14.2, 19, 33, 47, 100];

export function HomePage() {
  const navigate = useNavigate();
  const { pricing, switchDemoRole } = useAppStore();
  const [selectedState, setSelectedState] = useState('Odisha');
  const [autoCycleRates, setAutoCycleRates] = useState(true);
  const [isRateHovered, setIsRateHovered] = useState(false);
  const [tankWeightKg, setTankWeightKg] = useState(47);
  const [tankMaterial, setTankMaterial] = useState('crmo_alloy');
  const [tankDuration, setTankDuration] = useState('long');
  const [tankMedium, setTankMedium] = useState('Industrial LOT Fuel Gas');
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
    const clampedScroll = targetIdx < 0 ? maxOfferingStep : targetIdx > maxOfferingStep ? 0 : targetIdx;
    setActiveOfferingIdx(clampedScroll);
    const track = offeringsTrackRef.current;
    const cardEl = track?.children?.[clampedScroll];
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

  const adaptiveTankProfile = useMemo(() => {
    const mat = TANK_MATERIALS.find((m) => m.id === tankMaterial) || TANK_MATERIALS[0];
    const dur = TANK_DURATIONS.find((d) => d.id === tankDuration) || TANK_DURATIONS[0];
    const med = TANK_MEDIA.find((m) => m.id === tankMedium) || TANK_MEDIA[0];
    const tareKg = Number((tankWeightKg * mat.tareFactor + dur.extraTareKg).toFixed(1));
    const grossKg = Number((tareKg + tankWeightKg).toFixed(1));
    const badge =
      tankWeightKg >= 35 || tankDuration === 'long'
        ? 'Industrial Adaptive Vessel'
        : tankWeightKg >= 17
        ? 'Commercial Heavy Duty'
        : 'Compact Utility Tank';
    const title = `${tankWeightKg} kg ${mat.label} Tank`;
    return {
      mat,
      dur,
      med,
      tareDisplay: `${tareKg.toFixed(1)} kg`,
      grossDisplay: `${grossKg.toFixed(1)} kg`,
      badge,
      title,
      customSpec: {
        weightKg: tankWeightKg,
        materialType: tankMaterial,
        storageDuration: tankDuration,
        mediumLabel: med.label,
        tareDisplay: `${tareKg.toFixed(1)} kg`,
      },
    };
  }, [tankWeightKg, tankMaterial, tankDuration, tankMedium]);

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
                onClick={() => scrollToOffering(activeOfferingIdx === maxOfferingStep ? 0 : activeOfferingIdx + 1)}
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
          className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {BHARAT_FUEL_OFFERINGS.map((p) => {
            const Icon = p.icon;
            const livePrice =
              p.rateKey === 'domestic'
                ? formatINR(activeRate.domestic)
                : p.rateKey === 'commercial'
                ? formatINR(activeRate.commercial)
                : p.metricValue;
            return (
              <TiltCard3D
                key={p.id}
                as="button"
                onClick={() => navigate(p.to)}
                className={`shrink-0 w-[86%] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)] snap-start bg-white border border-slate-200/90 ${p.ring} rounded-3xl shadow-card hover:shadow-[0_22px_45px_-14px_rgba(16,29,48,0.20)] flex flex-col justify-between group text-left overflow-hidden transition-all`}
              >
                {/* Top Dark Studio Photo Stage */}
                <div className="relative h-44 w-full overflow-hidden bg-[#101D30]">
                  <img
                    src={p.image}
                    alt={p.title}
                    className={`h-full w-full object-cover ${p.imagePos} group-hover:scale-105 transition-transform duration-500`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101D30] via-[#101D30]/35 to-[#101D30]/15" />

                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#101D30]/80 backdrop-blur-md border border-white/15 text-[10px] font-bold uppercase tracking-wider text-white">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FB923C]" />
                      {p.tag}
                    </span>
                    <span className="font-heading font-black text-3xl text-white/30 leading-none select-none tabular-nums">
                      {p.num}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-orange-200 tracking-wide">
                      {p.specBadge}
                    </span>
                    <div className={`w-8 h-8 rounded-full border bg-white/95 flex items-center justify-center shadow-sm ${p.badgeBg}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Lower Precision Spec Sheet */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-heading font-extrabold text-lg sm:text-xl text-[#101D30] group-hover:text-[#EA580C] transition-colors leading-snug">
                      {p.title}
                    </h3>

                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {p.chips.map((chip) => (
                        <span
                          key={chip}
                          className="px-2.5 py-0.5 rounded-md bg-[#FDF7F1] border border-orange-200/70 text-[11px] font-semibold text-[#172033] tabular-nums"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed mt-3">
                      {p.desc}
                    </p>
                  </div>

                  <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 w-full">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block">
                        {p.rateKey ? `${selectedState} • ${p.metricTag}` : p.metricTag}
                      </span>
                      <span className={`font-heading font-extrabold text-base tabular-nums ${p.accent}`}>
                        {livePrice}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#101D30] group-hover:bg-gradient-to-r group-hover:from-[#FB923C] group-hover:to-[#EA580C] text-white text-xs font-semibold shadow-sm transition-all">
                      <span>{p.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </div>
              </TiltCard3D>
            );
          })}
        </div>
      </section>

      {/* Interactive Adaptable 3D Industrial Tank Studio */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 pb-12">
        <div className="rounded-3xl bg-gradient-to-br from-[#101D30] via-[#16253C] to-[#1F1A1C] text-white border border-white/10 shadow-elevated overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            {/* Left Live 3D Morphing Tank Stage */}
            <div className="lg:col-span-5 relative p-4 sm:p-6 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.22),transparent_70%)] flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-bold uppercase tracking-wider text-orange-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FB923C] animate-pulse" />
                  360° Adaptable Tank
                </span>
                <button
                  type="button"
                  onClick={() => setAutoRotate3D((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-semibold text-white transition-colors"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${autoRotate3D ? 'animate-spin' : ''}`} style={{ animationDuration: '4s' }} />
                  <span>{autoRotate3D ? 'Auto-Spin On' : 'Paused (Drag)'}</span>
                </button>
              </div>

              <InteractiveCylinder3D customSpec={adaptiveTankProfile.customSpec} autoRotate={autoRotate3D} />

              <div className="text-center space-y-1 pb-1">
                <p className="text-[11px] font-semibold text-orange-200">
                  Structure: {adaptiveTankProfile.dur.structureName}
                </p>
                <p className="text-[11px] text-slate-400">
                  Drag to inspect 360° • Shell scales &amp; hardware adapt live
                </p>
              </div>
            </div>

            {/* Right Industrial Tank Customization Console */}
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 space-y-5 border-t lg:border-t-0 lg:border-l border-white/10">
              <div>
                <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-orange-200 border border-white/10">
                  {adaptiveTankProfile.badge} • {adaptiveTankProfile.mat.pressureBar}
                </span>
                <h2 className="font-heading font-extrabold text-2xl sm:text-3xl mt-2.5">
                  {adaptiveTankProfile.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                  Adapt tank capacity (kg), shell material, and structural reinforcement ribs for {adaptiveTankProfile.med.label.toLowerCase()} over {adaptiveTankProfile.dur.label.toLowerCase()}.
                </p>
              </div>

              {/* Weight (kg) Slider + Quick Presets */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="tank-weight-range" className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold">
                    1. Stored Weight / Capacity (kg)
                  </label>
                  <span className="text-sm font-extrabold text-[#FB923C] tabular-nums">
                    {tankWeightKg} kg
                  </span>
                </div>
                <input
                  id="tank-weight-range"
                  type="range"
                  min={5}
                  max={100}
                  step={0.5}
                  value={tankWeightKg}
                  onChange={(e) => setTankWeightKg(Number(e.target.value))}
                  className="w-full accent-[#F97316] cursor-pointer"
                />
                <div className="flex flex-wrap gap-1.5">
                  {WEIGHT_PRESETS.map((kg) => (
                    <button
                      key={kg}
                      type="button"
                      onClick={() => setTankWeightKg(kg)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all tabular-nums ${
                        tankWeightKg === kg
                          ? 'bg-gradient-to-r from-[#FB923C] to-[#EA580C] border-[#EA580C] text-white shadow-sm'
                          : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {kg} kg
                    </button>
                  ))}
                </div>
              </div>

              {/* Material Type & Storage Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold mb-2">
                    2. Shell Material Type
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {TANK_MATERIALS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setTankMaterial(m.id)}
                        className={`px-2.5 py-2 rounded-xl text-[11px] font-semibold border text-left transition-all ${
                          tankMaterial === m.id
                            ? 'bg-white text-[#101D30] border-white shadow-sm'
                            : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <span className="block truncate">{m.label}</span>
                        <span className={`text-[10px] block truncate ${tankMaterial === m.id ? 'text-slate-600' : 'text-slate-400'}`}>
                          {m.wallMm}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold mb-2">
                    3. Storage Duration Profile
                  </p>
                  <div className="space-y-1.5">
                    {TANK_DURATIONS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setTankDuration(d.id)}
                        className={`w-full px-3 py-1.5 rounded-xl text-[11px] font-semibold border flex items-center justify-between transition-all ${
                          tankDuration === d.id
                            ? 'bg-[#EA580C]/90 border-[#FB923C] text-white shadow-sm'
                            : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <span>{d.label}</span>
                        <span className={`text-[10px] ${tankDuration === d.id ? 'text-orange-100' : 'text-slate-400'}`}>
                          {d.sub}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Stored Industrial Medium Selector */}
              <div>
                <label htmlFor="tank-medium-select" className="text-[11px] uppercase tracking-wider text-slate-300 font-semibold block mb-1.5">
                  4. Stored Industrial Material &amp; Off-Take Requirement
                </label>
                <select
                  id="tank-medium-select"
                  value={tankMedium}
                  onChange={(e) => setTankMedium(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#101D30] border border-white/20 text-xs sm:text-sm text-white font-semibold focus:outline-none focus:border-[#FB923C]"
                >
                  {TANK_MEDIA.map((item) => (
                    <option key={item.id} value={item.id} className="bg-[#101D30] text-white">
                      {item.label} ({item.valve})
                    </option>
                  ))}
                </select>
              </div>

              {/* Live Engineering Readouts */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[10px] text-slate-400 block">Tare Weight</span>
                  <span className="text-sm font-bold tabular-nums">{adaptiveTankProfile.tareDisplay}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[10px] text-slate-400 block">Gross Weight</span>
                  <span className="text-sm font-bold tabular-nums">{adaptiveTankProfile.grossDisplay}</span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[10px] text-slate-400 block">Wall / Rating</span>
                  <span className="text-xs font-bold block mt-0.5 tabular-nums">
                    {adaptiveTankProfile.mat.wallMm} • {adaptiveTankProfile.mat.pressureBar}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-[10px] text-slate-400 block">Valve Assembly</span>
                  <span className="text-[11px] font-semibold leading-tight block mt-0.5">
                    {adaptiveTankProfile.med.valve}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to={tankWeightKg >= 35 ? '/book-refill?provider=Bharat+Fuel+Industrial' : tankWeightKg >= 17 ? '/book-refill?provider=Bharat+Fuel+Commercial' : '/book-refill?provider=Bharat+Fuel+Domestic'}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-xs sm:text-sm font-semibold shadow-md transition-all"
                >
                  Book / Request Custom Tank <ArrowRight className="w-4 h-4" />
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
