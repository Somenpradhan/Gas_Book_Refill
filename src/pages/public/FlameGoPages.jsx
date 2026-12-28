import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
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
  MapPin,
  Radar,
  Search,
  ShieldCheck,
  Truck,
  Warehouse,
} from 'lucide-react';
import { BHARAT_FUEL_CATALOG, BRAND } from '../../config/brand';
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

export function TrackOrderPage() {
  const { refillBookings, purchaseOrders, registrations } = useAppStore();
  const location = useLocation();
  const rawInitial = new URLSearchParams(location.search).get('id') || 'BF123456';
  const initial = rawInitial.toUpperCase().startsWith('FG') ? `BF${rawInitial.slice(2)}` : rawInitial;
  const [query, setQuery] = useState(initial);
  const [activeId, setActiveId] = useState(initial);
  const [showLiveMap, setShowLiveMap] = useState(false);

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

  return (
    <div className="bg-gradient-to-b from-[#FDF7F1] to-white py-10 sm:py-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="text-center space-y-1.5">
          <h1 className="font-heading font-extrabold text-3xl text-[#172033]">Track Your Order</h1>
          <p className="text-sm text-slate-500">Get real-time updates on your refill</p>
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
          <div className="bg-white border border-orange-100 rounded-3xl shadow-elevated p-6 sm:p-8 space-y-8">
            <div className="relative grid grid-cols-4 gap-1 sm:gap-2 max-w-xl mx-auto">
              <div className="absolute left-[12.5%] right-[12.5%] top-3.5 h-0.5 bg-slate-200 z-0" />
              {refillMatch.timeline.map((step, idx) => (
                <div key={idx} className="relative z-10 flex flex-col items-center text-center gap-1.5 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center border-2 text-xs font-bold ${
                      step.done
                        ? 'bg-[#EA580C] border-[#EA580C] text-white'
                        : 'bg-white border-slate-300 text-slate-400'
                    }`}
                  >
                    {step.done && !step.current ? <Check className="w-3.5 h-3.5" /> : <span className="w-2 h-2 rounded-full bg-current" />}
                  </div>
                  <span className={`text-[11px] sm:text-xs font-semibold ${step.done ? 'text-[#172033]' : 'text-slate-400'}`}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="bg-[#FDF7F1] border border-orange-100 rounded-2xl p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-5 flex justify-center">
                <img
                  src="/images/flamego-scooter.jpg"
                  alt="Delivery partner on scooter with LPG cylinder"
                  className="w-52 h-40 object-contain rounded-xl bg-white p-2 border border-orange-100"
                />
              </div>
              <div className="sm:col-span-7 space-y-3">
                <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-[#172033]">
                  {refillMatch.status === 'Delivered'
                    ? 'Your cylinder has been Delivered!'
                    : 'Your cylinder is Out for Delivery!'}
                </h2>
                <div className="text-xs sm:text-sm text-slate-600">
                  <p className="text-slate-500">Expected Delivery</p>
                  <p className="font-bold text-[#172033]">{refillMatch.expectedWindow}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLiveMap(!showLiveMap)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors"
                >
                  <span>{showLiveMap ? 'Hide Live Dispatch' : 'Track Live Location'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {showLiveMap && (
              <div className="p-4 rounded-xl bg-orange-50/70 border border-orange-200 text-xs flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#EA580C]" />
                  <span>
                    Dispatched by <strong>{refillMatch.assignedDealer}</strong> • Delivery Address: {refillMatch.address}
                  </span>
                </div>
                <span className="font-semibold text-[#16865C]">ETA ~25 mins</span>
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

export function ServicesOverviewPage() {
  const { states, cnfAgents, distributors } = useAppStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
            Our Services &amp; Enterprise Network
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#172033] font-heading">
            Household Refills to Multi-State Industrial LPG Distribution
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Beyond doorstep bookings, {BRAND.name} powers automated LPG bottling plants, Carrying &amp; Forwarding depots, empty cylinder bulk procurement, and role-based financial reconciliation across {states.filter((s) => s.active).length} Indian states.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/lpg-pricing"
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white text-sm font-semibold inline-flex items-center gap-1.5"
            >
              State-Wise LPG Pricing <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/become-distributor"
              className="px-5 py-2.5 rounded-full border border-slate-300 bg-white text-[#172033] text-sm font-semibold"
            >
              Become a Distributor
            </Link>
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-full bg-[#101D30] text-white text-sm font-semibold"
            >
              Open 6-Role Portal
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          <img src="/images/bottling-plant.jpg" alt="LPG bottling plant" className="w-full h-48 object-cover rounded-2xl border border-slate-200" />
          <img src="/images/distribution-terminal.jpg" alt="LPG storage terminal" className="w-full h-48 object-cover rounded-2xl border border-slate-200" />
          <img src="/images/warehouse-depot.jpg" alt="C&F LPG warehouse" className="w-full h-48 object-cover rounded-2xl border border-slate-200" />
          <img src="/images/valves-inspection.jpg" alt="Quality valve inspection" className="w-full h-48 object-cover rounded-2xl border border-slate-200" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="p-6">
          <Factory className="w-7 h-7 text-[#EA580C] mb-3" />
          <h3 className="font-heading font-bold text-lg text-[#172033]">Domestic, Hotel &amp; Industrial</h3>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">4–15 kg domestic, 17/21/33 kg hotel commercial, and 43/47 kg LOT/VOT cylinders.</p>
        </Card>
        <Card className="p-6">
          <Warehouse className="w-7 h-7 text-[#EA580C] mb-3" />
          <h3 className="font-heading font-bold text-lg text-[#172033]">Bottling Plants &amp; {cnfAgents.length} C&amp;F Hubs</h3>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">Plants in Baripada (Odisha), Bengaluru (Karnataka) &amp; Etawah (UP) plus JV setups.</p>
        </Card>
        <Card className="p-6">
          <Cylinder className="w-7 h-7 text-[#EA580C] mb-3" />
          <h3 className="font-heading font-bold text-lg text-[#172033]">Auto LPG (ALDS) &amp; Empty Tiers</h3>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">40–50% fuel savings vs petrol &amp; bulk empty shell slabs from 1–49 to 500+.</p>
        </Card>
        <Card className="p-6">
          <Building2 className="w-7 h-7 text-[#EA580C] mb-3" />
          <h3 className="font-heading font-bold text-lg text-[#172033]">{distributors.length} Active Distributors</h3>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">Locked PO pricing, Accounts reconciliation &amp; instant GST PDFs.</p>
        </Card>
      </div>

      {/* Dedicated Large-Typography Bharat Fuel Energy Divisions & Nationwide Footprint */}
      <section className="space-y-8 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-widest text-[#EA580C] block">
              Owned by {BRAND.parentCompany} • 10+ Years Experience
            </span>
            <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-[#172033] leading-tight">
              Bharat Fuel Energy Divisions &amp; Nationwide Footprint
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
              Private LPG bottling, packed domestic &amp; hotel/industrial cylinders, Auto LPG Dispensing Stations (ALDS), and turnkey joint-venture bottling plants across India, Bangladesh &amp; Nepal.
            </p>
          </div>
          <Link
            to="/become-distributor"
            className="inline-flex items-center gap-2 text-sm sm:text-base font-bold text-[#EA580C] hover:underline shrink-0"
          >
            Explore Dealer, Distributor &amp; C&amp;F Criteria <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {BHARAT_FUEL_CATALOG.businessDivisions.map((div) => (
            <div
              key={div.title}
              className="bg-white border border-orange-100 rounded-2xl p-6 sm:p-7 shadow-card hover:shadow-elevated transition-shadow flex flex-col justify-between gap-4"
            >
              <div>
                <span className="inline-block px-3.5 py-1 rounded-full bg-orange-50 text-[#EA580C] text-xs sm:text-sm font-bold border border-orange-200/70">
                  {div.sizes}
                </span>
                <h3 className="font-heading font-bold text-lg sm:text-xl text-[#172033] mt-3.5">{div.title}</h3>
                <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">{div.summary}</p>
              </div>
              <Link
                to="/products"
                className="text-sm font-semibold text-[#172033] hover:text-[#EA580C] inline-flex items-center gap-1.5"
              >
                View Specifications <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-card space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-heading font-bold text-lg sm:text-xl text-[#172033]">
                Operational Bottling Plants &amp; State Presence
              </h3>
              <Link to="/network" className="text-sm font-semibold text-[#EA580C] hover:underline">
                All 9 State Offices →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {BHARAT_FUEL_CATALOG.bottlingPlants.map((plant) => (
                <div key={plant.name} className="p-4 rounded-xl bg-[#FDF7F1] border border-orange-100">
                  <p className="font-bold text-sm sm:text-base text-[#172033]">{plant.name}</p>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">{plant.address}</p>
                </div>
              ))}
            </div>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              <strong className="text-[#172033]">Operating States:</strong> {BHARAT_FUEL_CATALOG.operatingStatesList.join(' • ')}
            </p>
          </div>

          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-card space-y-4">
            <h3 className="font-heading font-bold text-lg sm:text-xl text-[#172033]">
              Bharat Fuel Officer &amp; Complaint Desk
            </h3>
            <div className="space-y-2.5 text-sm text-slate-600 leading-relaxed">
              <p><strong className="text-[#172033]">Call Us:</strong> {BRAND.supportPhone}</p>
              <p><strong className="text-[#172033]">Register Complain:</strong> {BRAND.complaintPhone}</p>
              <p><strong className="text-[#172033]">Email:</strong> {BRAND.supportEmail} • {BRAND.gmailSupport} • {BRAND.altEmail}</p>
              <p><strong className="text-[#172033]">Corporate Office:</strong> {BRAND.hqAddress}</p>
              <p><strong className="text-[#172033]">Odisha State Office:</strong> {BRAND.odishaAddress}</p>
              <p className="text-xs sm:text-sm text-slate-500">{BRAND.officePinAddress} • {BRAND.officeHours}</p>
            </div>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white text-sm font-semibold"
              >
                All Offices &amp; Contact
              </Link>
              <Link
                to="/become-distributor"
                className="px-5 py-2.5 rounded-full border border-slate-200 text-[#172033] text-sm font-semibold hover:border-[#EA580C]"
              >
                Franchise Criteria
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
