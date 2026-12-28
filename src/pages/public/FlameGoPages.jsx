import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  Cylinder,
  Factory,
  Flame,
  Fuel,
  Home,
  MapPin,
  Navigation,
  Pause,
  Play,
  Radar,
  RotateCcw,
  Search,
  ShieldCheck,
  Truck,
  Warehouse,
} from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime, formatINR } from '../../utils/formatters';
import { Button, Card, StatusBadge } from '../../components/ui/Primitives';
import { useToast } from '../../components/ui/ToastProvider';
import { InteractiveCylinder3D } from '../../components/common/InteractiveCylinder3D';

const BOOKING_PROVIDERS = [
  { id: 'Bharat Fuel Domestic', name: 'Domestic', sub: '5 & 14.2 kg Cylinders', defaultCylinder: '14.2 kg (Domestic)', color: 'text-[#EA580C]' },
  { id: 'Bharat Fuel Commercial', name: 'Commercial', sub: '19 kg Hotel & Retail', defaultCylinder: '19 kg (Commercial)', color: 'text-[#1D4ED8]' },
  { id: 'Bharat Fuel Industrial', name: 'Industrial', sub: '47 kg & LOT/VOT Supply', defaultCylinder: '47 kg (Industrial)', color: 'text-[#16865C]' },
];

const BOOKING_CUSTOM_SPECS = {
  '5 kg (Compact)': {
    label: '5 kg',
    customSpec: {
      weightKg: 5,
      materialType: 'carbon_steel',
      storageDuration: 'short',
      mediumLabel: 'COMPACT LPG',
      tareDisplay: '7.4 kg',
    },
  },
  '14.2 kg (Domestic)': {
    label: '14.2 kg',
    customSpec: {
      weightKg: 14.2,
      materialType: 'carbon_steel',
      storageDuration: 'short',
      mediumLabel: 'DOMESTIC LPG',
      tareDisplay: '15.3 kg',
    },
  },
  '19 kg (Commercial)': {
    label: '19 kg',
    customSpec: {
      weightKg: 19,
      materialType: 'carbon_steel',
      storageDuration: 'depot',
      mediumLabel: 'COMMERCIAL LPG',
      tareDisplay: '19.2 kg',
    },
  },
  '47 kg (Industrial)': {
    label: '47 kg',
    customSpec: {
      weightKg: 47,
      materialType: 'crmo_alloy',
      storageDuration: 'long',
      mediumLabel: 'INDUSTRIAL LPG',
      tareDisplay: '45.0 kg',
    },
  },
};

export function BookRefillPage() {
  const { states, pricing, currentUser, createRefillBooking } = useAppStore();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);

  const [provider, setProvider] = useState(params.get('provider') || 'Bharat Fuel Domestic');
  const [consumerNumber, setConsumerNumber] = useState('');
  const [cylinderType, setCylinderType] = useState(
    (params.get('provider') || '').includes('Commercial')
      ? '19 kg (Commercial)'
      : (params.get('provider') || '').includes('Industrial')
      ? '47 kg (Industrial)'
      : '14.2 kg (Domestic)'
  );
  const [selectedState, setSelectedState] = useState('Odisha');
  const [address, setAddress] = useState('Flat 402, Sai Enclave, Patia, Bhubaneswar, Odisha 751024');
  const [bookedOrder, setBookedOrder] = useState(null);

  useEffect(() => {
    const urlProvider = new URLSearchParams(location.search).get('provider');
    if (urlProvider) {
      setProvider(urlProvider);
      if (urlProvider.includes('Commercial')) setCylinderType('19 kg (Commercial)');
      else if (urlProvider.includes('Industrial')) setCylinderType('47 kg (Industrial)');
      else setCylinderType('14.2 kg (Domestic)');
    }
  }, [location.search]);

  const handleSelectPlan = (item) => {
    setProvider(item.id);
    if (item.id === 'Bharat Fuel Domestic') {
      if (cylinderType !== '5 kg (Compact)') setCylinderType(item.defaultCylinder);
    } else {
      setCylinderType(item.defaultCylinder);
    }
  };

  const handleCylinderTypeChange = (nextType) => {
    setCylinderType(nextType);
    if (nextType.includes('Commercial')) setProvider('Bharat Fuel Commercial');
    else if (nextType.includes('Industrial')) setProvider('Bharat Fuel Industrial');
    else setProvider('Bharat Fuel Domestic');
  };

  const selectedModelSpec = BOOKING_CUSTOM_SPECS[cylinderType] || BOOKING_CUSTOM_SPECS['14.2 kg (Domestic)'];

  const unitPrice = useMemo(() => {
    const isIndustrial = cylinderType.includes('47 kg') || cylinderType.includes('Industrial');
    const category = cylinderType.includes('Commercial') || isIndustrial ? 'Commercial' : 'Domestic';
    const cap = cylinderType.includes('19 kg') || isIndustrial ? '19 kg' : cylinderType.includes('5 kg') ? '5 kg' : '14.2 kg';
    const match =
      pricing.find((p) => p.state === selectedState && p.category === category && p.capacity === cap) ||
      pricing.find((p) => p.category === category && p.capacity === cap);
    if (!match) return isIndustrial ? 4350 : 950;
    return isIndustrial ? Math.round(match.referencePrice * 2.45) : match.referencePrice;
  }, [pricing, selectedState, cylinderType]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (consumerNumber.trim().length < 6) {
      toast.error('Consumer Number Required', 'Enter your 17-digit LPG consumer number (or demo digits).');
      return;
    }
    const created = createRefillBooking({
      provider,
      consumerNumber: consumerNumber.trim(),
      cylinderType,
      state: selectedState,
      customerName: currentUser?.name || 'Somen Pradhan',
      phone: currentUser?.phone || '+91 98610 22310',
      address,
      paymentMethod: 'UPI',
      amount: unitPrice,
    });
    setBookedOrder(created);
    toast.success(`Order Confirmed: #${created.id}`, `${provider} ${cylinderType} scheduled for delivery.`);
  };

  if (bookedOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <Card className="p-8 text-center space-y-4 rounded-2xl border-orange-100">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-[#16865C] border border-emerald-200 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#172033] font-heading">
            Refill Payment &amp; Booking Confirmed
          </h1>
          <p className="text-sm text-slate-600">
            Your <strong>{bookedOrder.provider}</strong> ({bookedOrder.cylinderType}) refill has been assigned to{' '}
            <strong>{bookedOrder.assignedDealer}</strong>.
          </p>
          <div className="bg-[#FDF7F1] border border-orange-200 rounded-xl p-4 max-w-xs mx-auto">
            <p className="text-xs text-slate-500 uppercase tracking-wider">Order ID</p>
            <p className="text-2xl font-bold font-mono text-[#EA580C] mt-1">#{bookedOrder.id}</p>
            <p className="text-xs font-semibold text-[#172033] mt-1">Paid: {formatINR(bookedOrder.amount)}</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to={`/track-order?id=${bookedOrder.id}`}
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white text-sm font-semibold"
            >
              Track Live Order →
            </Link>
            <button
              type="button"
              onClick={() => navigate('/customer/dashboard')}
              className="px-6 py-2.5 rounded-full border border-slate-200 bg-white text-sm font-semibold text-[#172033]"
            >
              Open Dashboard
            </button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-b from-[#FDF7F1] to-white py-10 sm:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-10">
        {/* Concept 1 Screen 2 Card */}
        <div className="bg-white border border-orange-100 rounded-3xl shadow-elevated overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            {/* Form Column */}
            <div className="lg:col-span-7 p-6 sm:p-10 space-y-6">
              <div>
                <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-[#172033]">
                  Book Your LPG Refill
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  Select your Bharat Fuel supply plan and fill in details
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* 3 Supply Plan Cards */}
                <div className="grid grid-cols-3 gap-3">
                  {BOOKING_PROVIDERS.map((p) => {
                    const active = provider === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectPlan(p)}
                        className={`p-3.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                          active
                            ? 'border-[#EA580C] bg-orange-50/70 ring-2 ring-[#EA580C]/20'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <Flame className={`w-5 h-5 ${active ? 'text-[#EA580C]' : 'text-slate-400'}`} />
                        <span className={`font-heading font-extrabold text-sm ${p.color}`}>{p.name}</span>
                        <span className="text-[10px] text-slate-400">{p.sub}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Consumer Number */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-[#172033]">Consumer Number</label>
                    <button
                      type="button"
                      onClick={() => setConsumerNumber('17000482910451283')}
                      className="text-[11px] font-semibold text-[#EA580C] hover:underline"
                    >
                      Fill Demo 17-Digit ID
                    </button>
                  </div>
                  <input
                    required
                    value={consumerNumber}
                    onChange={(e) => setConsumerNumber(e.target.value)}
                    placeholder="Enter 17 digit number"
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]/25 focus:border-[#EA580C] font-mono"
                  />
                </div>

                {/* Cylinder Type + State */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-[#172033] block mb-1.5">Cylinder Type</label>
                    <select
                      value={cylinderType}
                      onChange={(e) => handleCylinderTypeChange(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]/25 focus:border-[#EA580C]"
                    >
                      <option value="14.2 kg (Domestic)">14.2 kg (Domestic)</option>
                      <option value="19 kg (Commercial)">19 kg (Commercial)</option>
                      <option value="47 kg (Industrial)">47 kg (Industrial)</option>
                      <option value="5 kg (Compact)">5 kg (Compact)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#172033] block mb-1.5">State Pricing Zone</label>
                    <select
                      value={selectedState}
                      onChange={(e) => setSelectedState(e.target.value)}
                      className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white"
                    >
                      {states.filter((s) => s.active).map((s) => (
                        <option key={s.code} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-[#172033] block mb-1.5">Delivery Address</label>
                  <input
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/50"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white font-semibold text-sm shadow-md transition-all inline-flex items-center justify-center gap-2"
                >
                  <span>Proceed to Pay ({formatINR(unitPrice)})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Right Live 3D Product Model (Static Photo removed) */}
            <div className="lg:col-span-5 h-full bg-gradient-to-b from-[#101D30] to-[#1F1A1C] text-white flex flex-col items-center justify-between p-6">
              <div className="w-full flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-orange-200">
                  {selectedModelSpec.label} 3D Preview
                </span>
                <span className="px-3 py-1 rounded-full bg-white/10 text-[11px] font-semibold text-white">
                  360° 3D Model
                </span>
              </div>

              <div className="w-full">
                <InteractiveCylinder3D customSpec={selectedModelSpec.customSpec} autoRotate />
              </div>

              <p className="text-[11px] text-slate-400 text-center">
                Drag cylinder to inspect 360°
              </p>
            </div>
          </div>
        </div>

        {/* Bottom "Why Choose Bharat Fuel?" Strip matching Screen 2 */}
        <div className="text-center space-y-6">
          <h2 className="font-heading font-bold text-lg text-[#172033]">
            Why Choose Bharat Fuel?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-3xl mx-auto">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col items-center gap-2 shadow-card">
              <CalendarCheck2 className="w-6 h-6 text-[#EA580C]" />
              <span className="text-xs font-bold text-[#172033]">Instant Booking</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col items-center gap-2 shadow-card">
              <Radar className="w-6 h-6 text-[#EA580C]" />
              <span className="text-xs font-bold text-[#172033]">Real-Time Tracking</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col items-center gap-2 shadow-card">
              <ShieldCheck className="w-6 h-6 text-[#EA580C]" />
              <span className="text-xs font-bold text-[#172033]">Trusted &amp; Safe</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getRoutePoint(tNorm) {
  // Smooth two-segment Bezier route from Agency Depot (48, 128) -> Hub (300, 78) -> Customer Doorstep (552, 42)
  const t = Math.min(1, Math.max(0, tNorm));
  if (t <= 0.5) {
    const u = t * 2;
    const x = (1 - u) * (1 - u) * 48 + 2 * (1 - u) * u * 165 + u * u * 300;
    const y = (1 - u) * (1 - u) * 128 + 2 * (1 - u) * u * 26 + u * u * 78;
    return { x, y };
  }
  const u = (t - 0.5) * 2;
  const x = (1 - u) * (1 - u) * 300 + 2 * (1 - u) * u * 435 + u * u * 552;
  const y = (1 - u) * (1 - u) * 78 + 2 * (1 - u) * u * 130 + u * u * 42;
  return { x, y };
}

export function TrackOrderPage() {
  const { refillBookings, purchaseOrders, registrations } = useAppStore();
  const location = useLocation();
  const rawInitial = new URLSearchParams(location.search).get('id') || 'BF123456';
  const initial = rawInitial.toUpperCase().startsWith('FG') ? `BF${rawInitial.slice(2)}` : rawInitial;
  const [query, setQuery] = useState(initial);
  const [activeId, setActiveId] = useState(initial);
  const [showLiveMap, setShowLiveMap] = useState(true);
  const [liveProgress, setLiveProgress] = useState(28);
  const [isPlayingRide, setIsPlayingRide] = useState(true);

  useEffect(() => {
    const idFromUrl = new URLSearchParams(location.search).get('id');
    if (idFromUrl) {
      const normalized = idFromUrl.toUpperCase().startsWith('FG') ? `BF${idFromUrl.slice(2)}` : idFromUrl;
      setQuery(normalized);
      setActiveId(normalized);
    }
  }, [location.search]);

  const cleanId = activeId.replace(/^#/, '').trim().toLowerCase();
  const normalizedCleanId = cleanId.startsWith('fg') ? `bf${cleanId.slice(2)}` : cleanId;

  const refillMatch = (refillBookings || []).find((b) => b.id.toLowerCase() === normalizedCleanId);
  const poMatch = purchaseOrders.find((p) => p.id.toLowerCase() === cleanId);
  const regMatch = registrations.find((r) => r.referenceId.toLowerCase() === cleanId);

  // Initialize progress based on booking stage:
  // 'Processing' starts smoothly right around 16% (entering delivery), 'Out for Delivery' starts moving at 35%, 'Delivered' at 100%
  useEffect(() => {
    if (!refillMatch) return;
    if (refillMatch.status === 'Delivered') {
      setLiveProgress(100);
      setIsPlayingRide(false);
    } else if (refillMatch.status === 'Processing') {
      setLiveProgress(14);
      setIsPlayingRide(true);
      setShowLiveMap(true);
    } else {
      setLiveProgress(34);
      setIsPlayingRide(true);
      setShowLiveMap(true);
    }
  }, [refillMatch?.id, refillMatch?.status]);

  // Continuous real-time rider travel animation loop
  useEffect(() => {
    if (!refillMatch || !isPlayingRide) return undefined;
    const timer = setInterval(() => {
      setLiveProgress((prev) => {
        if (prev >= 100) {
          setIsPlayingRide(false);
          return 100;
        }
        return Math.min(100, Number((prev + 0.55).toFixed(2)));
      });
    }, 90);
    return () => clearInterval(timer);
  }, [refillMatch?.id, isPlayingRide]);

  const handleReplayRide = () => {
    setLiveProgress(10);
    setIsPlayingRide(true);
    setShowLiveMap(true);
  };

  // Derive live stage & telemetry from liveProgress
  const liveStageIndex =
    liveProgress >= 99 ? 3 : liveProgress >= 24 ? 2 : liveProgress >= 8 ? 1 : 0;
  const isActivelyMoving = isPlayingRide && liveProgress > 12 && liveProgress < 99.5;
  const roadTravelNorm = Math.min(1, Math.max(0, (liveProgress - 12) / 86));
  const mapPoint = getRoutePoint(roadTravelNorm);
  const kmLeft = Math.max(0, (4.8 * (1 - roadTravelNorm))).toFixed(1);
  const etaMins = liveProgress >= 99 ? 0 : Math.max(1, Math.ceil(18 * (1 - roadTravelNorm)));
  const liveSpeed = liveProgress >= 99 ? 0 : liveProgress < 20 ? 18 : 34;

  const animatedSteps = [
    { label: 'Booked', done: liveStageIndex >= 0, current: liveStageIndex === 0 },
    { label: 'Processing', done: liveStageIndex >= 1, current: liveStageIndex === 1 },
    { label: 'Out for Delivery', done: liveStageIndex >= 2, current: liveStageIndex === 2 },
    { label: 'Delivered', done: liveStageIndex >= 3, current: liveStageIndex === 3 },
  ];

  const liveHeadline =
    liveStageIndex >= 3
      ? 'Your cylinder has been Delivered!'
      : liveStageIndex === 2
      ? 'Rider is on the way with your LPG cylinder!'
      : 'Order Processing — Rider departing depot!';

  return (
    <div className="bg-gradient-to-b from-[#FDF7F1] to-white py-10 sm:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="font-heading font-extrabold text-3xl text-[#172033]">Track Your Order</h1>
          <p className="text-sm text-slate-500">Live animated scooty dispatch &amp; real-time route tracking</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setActiveId(query);
          }}
          className="flex items-center gap-2 max-w-lg mx-auto"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Order ID (e.g. BF123456)"
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-full bg-white font-mono"
            />
          </div>
          <Button
            type="submit"
            variant="accent"
            className="rounded-full px-5"
          >
            Track
          </Button>
        </form>

        <div className="flex flex-wrap justify-center gap-2 text-xs text-slate-500">
          {['BF123456', 'BF123455', 'PO-2026-1041', 'REG-2026-8841'].map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setQuery(id);
                setActiveId(id);
              }}
              className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 hover:border-[#EA580C] font-mono text-slate-700"
            >
              #{id}
            </button>
          ))}
        </div>

        {refillMatch && (
          <div className="bg-white border border-orange-100 rounded-3xl shadow-elevated p-6 sm:p-8 space-y-6">
            {/* Animated 4-Step Progress Timeline */}
            <div className="relative grid grid-cols-4 gap-1 sm:gap-2 max-w-xl mx-auto">
              <div className="absolute left-[12.5%] right-[12.5%] top-3.5 h-1 bg-slate-200 rounded-full z-0 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] rounded-full"
                  animate={{ width: `${Math.min(100, Math.max(0, liveProgress))}%` }}
                  transition={{ ease: 'linear', duration: 0.12 }}
                />
              </div>
              {animatedSteps.map((step, idx) => (
                <div key={idx} className="relative z-10 flex flex-col items-center text-center gap-1.5 min-w-0">
                  <div
                    className={`relative w-7 h-7 rounded-full flex items-center justify-center border-2 text-xs font-bold transition-colors ${
                      step.done
                        ? 'bg-[#EA580C] border-[#EA580C] text-white'
                        : 'bg-white border-slate-300 text-slate-400'
                    }`}
                  >
                    {step.current && liveStageIndex < 3 && (
                      <span className="absolute -inset-1.5 rounded-full bg-[#FB923C]/40 animate-ping" />
                    )}
                    {step.done && !step.current ? (
                      <Check className="w-3.5 h-3.5 relative z-10" />
                    ) : step.current && liveStageIndex === 3 ? (
                      <Check className="w-3.5 h-3.5 relative z-10" />
                    ) : (
                      <span className="w-2 h-2 rounded-full bg-current relative z-10" />
                    )}
                  </div>
                  <span className={`text-[11px] sm:text-xs font-semibold ${step.done ? 'text-[#172033]' : 'text-slate-400'}`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Animated Scooty Road Track + Live Status Banner */}
            <div className="bg-[#FDF7F1] border border-orange-100 rounded-2xl p-5 sm:p-6 space-y-5 overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                    <span className={`w-2 h-2 rounded-full ${liveStageIndex >= 3 ? 'bg-[#16865C]' : 'bg-[#EA580C] animate-pulse'}`} />
                    {liveStageIndex >= 3
                      ? 'Delivered Successfully'
                      : liveStageIndex === 2
                      ? `Live Transit • ${kmLeft} km away`
                      : 'Processing & Dispatching'}
                  </div>
                  <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-[#172033]">
                    {liveHeadline}
                  </h2>
                  <p className="text-xs text-slate-600">
                    Expected Delivery: <strong className="text-[#172033]">{refillMatch.expectedWindow}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsPlayingRide((prev) => !prev)}
                    disabled={liveProgress >= 100}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-orange-200 text-xs font-semibold text-[#172033] hover:border-[#EA580C] disabled:opacity-50"
                  >
                    {isPlayingRide ? <Pause className="w-3.5 h-3.5 text-[#EA580C]" /> : <Play className="w-3.5 h-3.5 text-[#EA580C]" />}
                    <span>{isPlayingRide ? 'Pause' : 'Resume'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReplayRide}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-orange-200 text-xs font-semibold text-[#172033] hover:border-[#EA580C]"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#EA580C]" />
                    <span>Replay Ride</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowLiveMap(!showLiveMap)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white text-xs font-semibold shadow-sm"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{showLiveMap ? 'Hide Route Map' : 'Track Live Location'}</span>
                  </button>
                </div>
              </div>

              {/* Animated Scooty Driving Track */}
              <div className="relative h-36 sm:h-40 rounded-2xl bg-gradient-to-b from-white/80 to-[#F7ECE0] border border-orange-200/70 overflow-hidden px-4">
                {/* Depot & Home Endpoint Labels */}
                <div className="absolute top-3 left-3.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 border border-slate-200 text-[10px] font-bold text-[#101D30] shadow-xs">
                  <Warehouse className="w-3 h-3 text-[#EA580C]" />
                  <span>Depot</span>
                </div>
                <div className="absolute top-3 right-3.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 border border-emerald-200 text-[10px] font-bold text-[#16865C] shadow-xs">
                  <Home className="w-3 h-3" />
                  <span>Doorstep</span>
                </div>

                {/* Road Surface + Animated Moving Dashed Markings */}
                <div className="absolute inset-x-0 bottom-0 h-9 bg-[#1E293B] border-t-2 border-[#334155] flex items-center overflow-hidden">
                  <motion.div
                    className="flex gap-6 whitespace-nowrap w-[200%]"
                    animate={{ x: isActivelyMoving ? ['0%', '-50%'] : '0%' }}
                    transition={{ repeat: Infinity, ease: 'linear', duration: 1.3 }}
                  >
                    {Array.from({ length: 32 }).map((_, i) => (
                      <span key={i} className="inline-block w-8 h-1 rounded-full bg-amber-300/70 shrink-0" />
                    ))}
                  </motion.div>
                </div>

                {/* Orange Travelled Trail on Road Top */}
                <div
                  className="absolute left-0 bottom-[34px] h-1 bg-gradient-to-r from-[#FB923C] to-[#EA580C] transition-all duration-100"
                  style={{ width: `${6 + roadTravelNorm * 82}%` }}
                />

                {/* Moving Scooty Rider */}
                <motion.div
                  className="absolute bottom-[18px] -translate-x-1/2 z-10 flex items-center"
                  animate={{ left: `${10 + roadTravelNorm * 78}%` }}
                  transition={{ ease: 'linear', duration: 0.12 }}
                >
                  {/* Wind Speed Lines behind Scooty while Moving */}
                  {isActivelyMoving && (
                    <div className="hidden sm:flex flex-col gap-1.5 mr-1 opacity-80">
                      <motion.span
                        className="block w-5 h-0.5 rounded-full bg-[#EA580C]"
                        animate={{ opacity: [0.2, 1, 0.2], x: [0, -6, 0] }}
                        transition={{ repeat: Infinity, duration: 0.5 }}
                      />
                      <motion.span
                        className="block w-8 h-0.5 rounded-full bg-[#FB923C]"
                        animate={{ opacity: [0.4, 1, 0.4], x: [0, -9, 0] }}
                        transition={{ repeat: Infinity, duration: 0.4, delay: 0.1 }}
                      />
                    </div>
                  )}
                  <motion.div
                    animate={
                      isActivelyMoving
                        ? { y: [0, -2.5, 0], rotate: [-1, 0.8, -1] }
                        : { y: 0, rotate: 0 }
                    }
                    transition={{ repeat: Infinity, duration: 0.42, ease: 'easeInOut' }}
                    className="relative"
                  >
                    <img
                      src="/images/flamego-scooter.jpg"
                      alt="Bharat Fuel rider on scooty delivering cylinder"
                      className="h-24 sm:h-28 w-auto object-contain mix-blend-multiply drop-shadow-sm select-none pointer-events-none"
                    />
                  </motion.div>
                </motion.div>
              </div>
            </div>

            {/* Interactive Live GPS Route Map */}
            {showLiveMap && (
              <div className="rounded-2xl bg-[#101D30] text-white p-4 sm:p-5 border border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#16865C] animate-pulse" />
                    <span className="font-bold text-orange-200 uppercase tracking-wider text-[11px]">
                      Live GPS Route Tracker
                    </span>
                    <span className="text-slate-400">• Dispatched by {refillMatch.assignedDealer}</span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-bold tabular-nums text-orange-300">
                    {etaMins === 0 ? 'Arrived at Doorstep' : `ETA ~${etaMins} min${etaMins > 1 ? 's' : ''}`}
                  </span>
                </div>

                {/* Live SVG Vector Route Map */}
                <div className="relative rounded-xl bg-[#0B1424] border border-white/10 overflow-hidden">
                  <svg viewBox="0 0 600 170" className="w-full h-40 sm:h-44 block">
                    <defs>
                      <pattern id="cityGrid" width="30" height="30" patternUnits="userSpaceOnUse">
                        <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width="600" height="170" fill="url(#cityGrid)" />

                    {/* Secondary City Streets */}
                    <path d="M 0 110 L 600 95 M 180 0 L 210 170 M 410 0 L 385 170" stroke="rgba(255,255,255,0.07)" strokeWidth="1.5" fill="none" />

                    {/* Planned Route Dashed Track */}
                    <path
                      d="M 48 128 Q 165 26 300 78 T 552 42"
                      fill="none"
                      stroke="rgba(255,255,255,0.20)"
                      strokeWidth="4"
                      strokeDasharray="6 6"
                      strokeLinecap="round"
                    />

                    {/* Covered Route Orange Trail */}
                    <path
                      d="M 48 128 Q 165 26 300 78 T 552 42"
                      fill="none"
                      stroke="#F97316"
                      strokeWidth="4"
                      strokeLinecap="round"
                      pathLength="100"
                      strokeDasharray={`${Math.max(1, roadTravelNorm * 100)} 100`}
                    />

                    {/* Depot Start Marker */}
                    <circle cx="48" cy="128" r="6" fill="#1E293B" stroke="#FB923C" strokeWidth="2.5" />
                    <text x="48" y="150" textAnchor="middle" fill="#94A3B8" fontSize="10" fontWeight="600">
                      Agency Depot
                    </text>

                    {/* Checkpost Midpoint Marker */}
                    <circle cx="300" cy="78" r="4" fill="#0B1424" stroke="#64748B" strokeWidth="2" />
                    <text x="300" y="98" textAnchor="middle" fill="#64748B" fontSize="9">
                      City Dispatch Hub
                    </text>

                    {/* Customer Destination Marker */}
                    <circle cx="552" cy="42" r="10" fill="rgba(22,134,92,0.25)" />
                    <circle cx="552" cy="42" r="5.5" fill="#16865C" stroke="#FFFFFF" strokeWidth="2" />
                    <text x="540" y="24" textAnchor="end" fill="#A7F3D0" fontSize="10" fontWeight="700">
                      Customer Location
                    </text>

                    {/* Live Animated Rider Beacon on Exact Bezier Coordinates */}
                    <g transform={`translate(${mapPoint.x.toFixed(1)}, ${mapPoint.y.toFixed(1)})`}>
                      <circle r="15" fill="rgba(249,115,22,0.28)">
                        <animate attributeName="r" values="9;18;9" dur="1.4s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.7;0.15;0.7" dur="1.4s" repeatCount="indefinite" />
                      </circle>
                      <circle r="7.5" fill="#EA580C" stroke="#FFFFFF" strokeWidth="2.5" />
                    </g>
                  </svg>
                </div>

                {/* Live Telemetry Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 block uppercase">Progress</span>
                    <span className="font-bold text-white tabular-nums">{Math.round(liveProgress)}%</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 block uppercase">Rider Speed</span>
                    <span className="font-bold text-white tabular-nums">{liveSpeed} km/h</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 block uppercase">Distance Left</span>
                    <span className="font-bold text-orange-300 tabular-nums">{kmLeft} km</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-[10px] text-slate-400 block uppercase">Destination</span>
                    <span className="font-semibold text-white truncate block">{refillMatch.state}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100">
              <p className="font-heading font-bold text-sm text-[#172033] mb-3">Order Details</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block">Order ID</span>
                  <span className="font-bold font-mono text-[#172033] mt-0.5 block">#{refillMatch.id}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Booking Time</span>
                  <span className="font-semibold text-[#172033] mt-0.5 block">{refillMatch.bookingTime}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Supply Plan</span>
                  <span className="font-semibold text-[#172033] mt-0.5 block">{refillMatch.provider}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {!refillMatch && poMatch && (
          <Card className="p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-mono text-slate-500">{poMatch.id}</p>
                <h2 className="text-lg font-bold text-[#111827]">
                  {poMatch.distributorName} ({poMatch.quantity} × {poMatch.capacity})
                </h2>
              </div>
              <StatusBadge status={poMatch.status} />
            </div>
            <div className="space-y-2 text-xs">
              {poMatch.history.map((h, i) => (
                <div key={i} className="flex justify-between p-2.5 rounded bg-slate-50">
                  <span><strong>{h.status}</strong> — {h.note}</span>
                  <span className="text-slate-500">{formatDateTime(h.at)}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {!refillMatch && !poMatch && regMatch && (
          <Card className="p-6 space-y-2">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-[#111827]">{regMatch.businessName}</h2>
              <StatusBadge status={regMatch.status} />
            </div>
            <p className="text-xs text-slate-600">Reference: <span className="font-mono">{regMatch.referenceId}</span></p>
            <p className="text-xs text-slate-600">Distributor ID: <span className="font-mono font-bold">{regMatch.distributorId || 'Pending Approval'}</span></p>
          </Card>
        )}

        {!refillMatch && !poMatch && !regMatch && (
          <Card className="p-8 text-center text-sm text-slate-500">
            No order found for <span className="font-mono font-bold">{activeId}</span>. Try <code className="font-mono">BF123456</code>.
          </Card>
        )}
      </div>
    </div>
  );
}

const SERVICE_DIVISION_SHOWCASE = [
  {
    num: '01',
    title: 'Domestic LPG Supply',
    sizes: '4 kg, 6 kg, 10 kg, 12 kg, 14.2 kg & 15 kg',
    image: '/images/bharat-fuel-hero-marble.jpg',
    imagePos: 'object-[82%_center]',
    icon: Flame,
    tag: 'Home Kitchens & Apartments',
    summary:
      'Instant domestic LPG connection with minimal documentation, tamper-proof seal verification, and doorstep delivery through authorized Bharat Fuel distributors.',
    highlights: ['Tamper-Proof BIS Seal', 'Instant Refill Scheduling', '100% Weight Verification'],
    cta: 'Book Domestic Refill',
    to: '/book-refill?provider=Bharat+Fuel+Domestic',
  },
  {
    num: '02',
    title: 'Hotel & Commercial Supply',
    sizes: '17 kg, 19 kg, 21 kg & 33 kg',
    image: '/images/bharat-fuel-hero-commercial.jpg',
    imagePos: 'object-[82%_center]',
    icon: Building2,
    tag: 'Hotels, Restaurants & Catering',
    summary:
      'High calorific value and high propane content cylinders tailored for hotels, restaurants, catering businesses, sweet shops, and hospitals.',
    highlights: ['High-Propane BTU Grade', 'Priority C&F Dispatch', 'GST Invoice Ready'],
    cta: 'Book Commercial Order',
    to: '/book-refill?provider=Bharat+Fuel+Commercial',
  },
  {
    num: '03',
    title: 'Industrial LPG Supply',
    sizes: '43 kg, 47 kg & LOT/VOT Systems',
    image: '/images/bharat-fuel-hero-industrial.jpg',
    imagePos: 'object-[82%_center]',
    icon: Factory,
    tag: 'Plants, Boilers & Foundries',
    summary:
      'Heavy-capacity industrial & specialty gaseous solutions engineered with Liquid Off-Take (LOT) / Vapour Off-Take (VOT) systems and strict safety compliance.',
    highlights: ['LOT & VOT Manifold Spec', 'Zero-Interrupt Bulk POs', 'PESO Certified Valves'],
    cta: 'Order Industrial Tanks',
    to: '/book-refill?provider=Bharat+Fuel+Industrial',
  },
  {
    num: '04',
    title: 'Auto LPG Dispensing Stations (ALDS)',
    sizes: '40–50% Savings vs Petrol',
    image: '/images/distribution-terminal.jpg',
    imagePos: 'object-center',
    icon: Fuel,
    tag: 'Clean Automotive Energy',
    summary:
      'Clean automotive LPG dispensing station franchises backed by Trinetra Petroleum technical guidance, branding support, and station staff training.',
    highlights: ['Turnkey Station Setup', 'Branding & Marketing', 'Staff Technical Training'],
    cta: 'Explore Franchise Options',
    to: '/become-distributor',
  },
  {
    num: '05',
    title: 'Pipeline & Bulk Marketing',
    sizes: 'Parallel Marketing & Auto LPG',
    image: '/images/valves-inspection.jpg',
    imagePos: 'object-center',
    icon: Truck,
    tag: 'TPPL Blending & Bulk Supply',
    summary:
      'Chain of TPPL LPG blending plants supplying bulk LPG to parallel marketers, packed cylinder stations, and commercial manifold networks.',
    highlights: ['TPPL Blending Network', 'Parallel Marketer Tie-Ups', 'Empty Shell Tier Pricing'],
    cta: 'Explore Supply Network',
    to: '/network',
  },
  {
    num: '06',
    title: 'Bottling Plants & Joint Ventures',
    sizes: 'India, Bangladesh & Nepal',
    image: '/images/bottling-plant.jpg',
    imagePos: 'object-center',
    icon: Warehouse,
    tag: 'Plant Leasing & Turnkey JV',
    summary:
      'Private LPG bottling carousels for rapid refills, plant leasing for private/public players, government tenders, and turnkey JV plant construction.',
    highlights: ['Zero Security Deposit', 'Free Company Transport', 'Pan-India & Export JV'],
    cta: 'View Criteria & Partners',
    to: '/become-distributor',
  },
];

export function ServicesOverviewPage() {
  const { states, cnfAgents, distributors } = useAppStore();
  const [activeDivIdx, setActiveDivIdx] = useState(0);
  const activeDiv = SERVICE_DIVISION_SHOWCASE[activeDivIdx] || SERVICE_DIVISION_SHOWCASE[0];
  const ActiveDivIcon = activeDiv.icon;
  const activeStateCount = states.filter((s) => s.active).length;

  return (
    <div className="bg-gradient-to-b from-[#FDF7F1] via-white to-[#FDF7F1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-14">
        {/* 1. Architectural Hero + Staggered Industrial Gallery Collage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-orange-200/80 shadow-sm text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              <span className="w-2 h-2 rounded-full bg-[#EA580C] animate-pulse" />
              Owned by {BRAND.parentCompany}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#101D30] font-heading leading-[1.08] tracking-tight">
              Household Refills to{' '}
              <span className="text-[#EA580C]">Multi-State Industrial</span> LPG Distribution
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              Beyond doorstep bookings, <strong>{BRAND.shortName}</strong> powers automated refilling carousels, Carrying &amp; Forwarding depots, Auto LPG (ALDS) stations, and turnkey joint-venture bottling plants across India, Bangladesh &amp; Nepal.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/lpg-pricing"
                className="px-6 py-3 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] text-white text-sm font-semibold shadow-md inline-flex items-center gap-2 transition-all"
              >
                State-Wise LPG Pricing <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/become-distributor"
                className="px-6 py-3 rounded-full border border-slate-300 bg-white hover:border-[#EA580C] text-[#172033] text-sm font-semibold transition-colors"
              >
                Become a Distributor
              </Link>
              <Link
                to="/login"
                className="px-6 py-3 rounded-full bg-[#101D30] hover:bg-[#1a2d49] text-white text-sm font-semibold transition-colors"
              >
                Open 6-Role Portal
              </Link>
            </div>
          </div>

          {/* Staggered Asymmetric Photo Mosaic */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4 items-start">
            <div className="space-y-4">
              <div className="group relative h-48 sm:h-52 rounded-3xl overflow-hidden shadow-card border border-slate-200/70">
                <img src="/images/bottling-plant.jpg" alt="Automated LPG bottling plant" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101D30]/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-orange-300 block">Refilling Carousels</span>
                  <p className="text-xs font-bold text-white">Bottling Plants (IN &amp; JV)</p>
                </div>
              </div>
              <div className="group relative h-44 sm:h-48 rounded-3xl overflow-hidden shadow-card border border-slate-200/70">
                <img src="/images/warehouse-depot.jpg" alt="C&F LPG warehouse hub" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101D30]/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-orange-300 block">Regional Depots</span>
                  <p className="text-xs font-bold text-white">C&amp;F Hub Allocation</p>
                </div>
              </div>
            </div>
            <div className="space-y-4 sm:mt-6">
              <div className="group relative h-44 sm:h-48 rounded-3xl overflow-hidden shadow-card border border-slate-200/70">
                <img src="/images/distribution-terminal.jpg" alt="Bulk LPG storage terminal" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101D30]/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-orange-300 block">ALDS &amp; Terminal</span>
                  <p className="text-xs font-bold text-white">Bulk TPPL Blending</p>
                </div>
              </div>
              <div className="group relative h-48 sm:h-52 rounded-3xl overflow-hidden shadow-card border border-slate-200/70">
                <img src="/images/valves-inspection.jpg" alt="PESO valve safety testing" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101D30]/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-orange-300 block">Safety First</span>
                  <p className="text-xs font-bold text-white">PESO Valve QA Lab</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Dark Midnight Navy Enterprise Operations Command Strip */}
        <div className="rounded-3xl bg-gradient-to-r from-[#101D30] via-[#15253D] to-[#101D30] text-white border border-white/10 shadow-elevated px-6 sm:px-10 py-7">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 lg:divide-x divide-white/10">
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-widest text-orange-300">Heritage</span>
              <p className="font-heading font-black text-3xl sm:text-4xl tabular-nums">10+ Yrs</p>
              <p className="text-xs text-slate-300">Trinetra Petroleum LPG Expertise</p>
            </div>
            <div className="space-y-1 lg:pl-8">
              <span className="text-[11px] font-bold uppercase tracking-widest text-orange-300">Core Divisions</span>
              <p className="font-heading font-black text-3xl sm:text-4xl tabular-nums">6 Lines</p>
              <p className="text-xs text-slate-300">Domestic to LOT/VOT &amp; ALDS</p>
            </div>
            <div className="space-y-1 lg:pl-8">
              <span className="text-[11px] font-bold uppercase tracking-widest text-orange-300">Infrastructure</span>
              <p className="font-heading font-black text-3xl sm:text-4xl tabular-nums">
                3 Plants • {cnfAgents.length} C&amp;F
              </p>
              <p className="text-xs text-slate-300">Baripada, Bengaluru &amp; Etawah</p>
            </div>
            <div className="space-y-1 lg:pl-8">
              <span className="text-[11px] font-bold uppercase tracking-widest text-orange-300">Supply Network</span>
              <p className="font-heading font-black text-3xl sm:text-4xl tabular-nums">
                {activeStateCount} States • {distributors.length} Partners
              </p>
              <p className="text-xs text-slate-300">Locked POs &amp; Instant Invoices</p>
            </div>
          </div>
        </div>

        {/* 3. Interactive Out-of-the-Box 6-Division Split Explorer */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
                Interactive Service Matrix
              </span>
              <h2 className="font-heading font-extrabold text-2xl sm:text-4xl text-[#101D30] mt-1">
                Bharat Fuel Energy Divisions &amp; Capabilities
              </h2>
            </div>
            <Link
              to="/become-distributor"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#EA580C] hover:underline shrink-0"
            >
              Explore Dealer, Distributor &amp; C&amp;F Criteria <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Vertical Division Command Selector */}
            <div className="lg:col-span-5 flex flex-col gap-2.5">
              {SERVICE_DIVISION_SHOWCASE.map((div, idx) => {
                const isSelected = activeDivIdx === idx;
                const RowIcon = div.icon;
                return (
                  <button
                    key={div.title}
                    type="button"
                    onClick={() => setActiveDivIdx(idx)}
                    className={`w-full text-left rounded-2xl p-4 border transition-all flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#101D30] text-white border-[#101D30] shadow-elevated translate-x-1'
                        : 'bg-white text-[#172033] border-slate-200 hover:border-[#EA580C]/60 hover:bg-orange-50/40'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-heading font-extrabold text-xs tabular-nums ${
                          isSelected
                            ? 'bg-gradient-to-br from-[#FB923C] to-[#EA580C] text-white'
                            : 'bg-[#FDF7F1] text-[#EA580C] border border-orange-200/70'
                        }`}
                      >
                        <RowIcon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <span className={`text-[10px] font-bold uppercase tracking-wider block ${isSelected ? 'text-orange-300' : 'text-slate-400'}`}>
                          {div.num} • {div.sizes}
                        </span>
                        <span className="font-heading font-bold text-sm sm:text-base block truncate">
                          {div.title}
                        </span>
                      </div>
                    </div>
                    <ArrowRight className={`w-4 h-4 shrink-0 transition-transform ${isSelected ? 'text-[#FB923C] translate-x-0.5' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </div>

            {/* Right Active Division Immersive Showcase Panel */}
            <div className="lg:col-span-7 rounded-3xl bg-white border border-orange-100 shadow-elevated overflow-hidden flex flex-col justify-between">
              <div className="relative h-60 sm:h-64 w-full overflow-hidden bg-[#101D30]">
                <img
                  key={activeDiv.num}
                  src={activeDiv.image}
                  alt={activeDiv.title}
                  className={`w-full h-full object-cover ${activeDiv.imagePos} transition-all duration-500`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101D30] via-[#101D30]/35 to-transparent" />

                <div className="absolute top-4 left-5 right-5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#101D30]/85 backdrop-blur-md border border-white/15 text-xs font-bold text-white">
                    <ActiveDivIcon className="w-3.5 h-3.5 text-[#FB923C]" />
                    {activeDiv.tag}
                  </span>
                  <span className="font-heading font-black text-5xl text-white/25 select-none tabular-nums leading-none">
                    {activeDiv.num}
                  </span>
                </div>

                <div className="absolute bottom-4 left-5 right-5">
                  <span className="inline-block px-3 py-0.5 rounded-md bg-[#EA580C] text-white text-xs font-bold mb-1.5">
                    {activeDiv.sizes}
                  </span>
                  <h3 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
                    {activeDiv.title}
                  </h3>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-5 flex-1 flex flex-col justify-between">
                <div className="space-y-4">
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {activeDiv.summary}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {activeDiv.highlights.map((hl) => (
                      <div
                        key={hl}
                        className="px-3.5 py-2.5 rounded-xl bg-[#FDF7F1] border border-orange-200/60 text-xs font-semibold text-[#172033] flex items-center gap-2"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#16865C] shrink-0" />
                        <span>{hl}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 font-medium">
                    PESO &amp; BIS Compliant • Trinetra Petroleum Network
                  </span>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to="/products"
                      className="px-4 py-2.5 rounded-full border border-slate-200 hover:border-[#EA580C] text-xs font-semibold text-[#172033]"
                    >
                      View Technical Specs
                    </Link>
                    <Link
                      to={activeDiv.to}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white text-xs sm:text-sm font-semibold shadow-sm"
                    >
                      {activeDiv.cta} <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
