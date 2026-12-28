import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Cylinder,
  Factory,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Warehouse,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BHARAT_FUEL_CATALOG, BRAND } from '../../config/brand';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime, formatINR } from '../../utils/formatters';
import { Button, Card, DisclaimerBanner } from '../../components/ui/Primitives';
import { useToast } from '../../components/ui/ToastProvider';

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-industrial-orange">
            About {BRAND.shortName} • {BRAND.parentCompany}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 font-heading">
            Private LPG Bottling, Auto LPG &amp; Multi-State Supply Chain
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
            <strong>Bharat Fuel</strong> is owned by <strong>{BRAND.parentCompany}</strong>, backed by 10+ years of promoter industry experience. Our bottling plants are equipped with state-of-the-art refilling carousels for fast refills across domestic, hotel/commercial, industrial, and Auto LPG segments. We also participate in government tenders, offer bottling plants on lease to private/public gas providers, and execute turnkey JV plant construction across India (including Bengaluru, Odisha &amp; UP) as well as Bangladesh and Nepal.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
            <Card className="p-4">
              <p className="text-2xl font-bold text-navy-900 tabular-nums">10+ Yrs</p>
              <p className="text-xs text-ink-secondary mt-0.5">LPG Agency &amp; Bottling Heritage</p>
            </Card>
            <Card className="p-4">
              <p className="text-2xl font-bold text-navy-900 tabular-nums">6 Areas</p>
              <p className="text-xs text-ink-secondary mt-0.5">Domestic, Hotel, Industrial, ALDS, Pipeline &amp; Bottling</p>
            </Card>
            <Card className="p-4 col-span-2 sm:col-span-1">
              <p className="text-2xl font-bold text-navy-900 tabular-nums">100%</p>
              <p className="text-xs text-ink-secondary mt-0.5">PESO-Compliant Operations</p>
            </Card>
          </div>
        </div>
        <div className="lg:col-span-6">
          <img
            src="/images/bottling-plant.jpg"
            alt="Bharat Fuel automated LPG refilling carousel plant"
            className="w-full h-80 object-cover rounded-lg border border-surface-border shadow-card"
          />
        </div>
      </div>

      {/* CEO Vision & 6 Core Business Areas */}
      <Card className="p-6 sm:p-8 space-y-4">
        <span className="text-xs font-bold uppercase tracking-widest text-industrial-orange">Leadership Message</span>
        <h2 className="text-xl font-bold text-navy-900 font-heading">Six Core Business Areas Tailored to India&apos;s Energy Needs</h2>
        <p className="text-sm text-ink-secondary leading-relaxed">
          From day one, Bharat Fuel has contributed to client and community prosperity across six integrated verticals: Domestic supply, Commercial/Hotel supply, Industrial gas solutions, Auto LPG Dispensing Stations (ALDS), Pipeline bulk marketing, and Bottling Plant construction &amp; leasing.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {BHARAT_FUEL_CATALOG.businessDivisions.map((d) => (
            <div key={d.title} className="p-4 rounded-lg bg-slate-50 border border-surface-border">
              <p className="text-xs font-bold text-industrial-orange">{d.sizes}</p>
              <h3 className="text-sm font-bold text-navy-900 mt-1">{d.title}</h3>
              <p className="text-xs text-ink-secondary mt-1 leading-relaxed">{d.summary}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* System Architecture Visual */}
      <Card className="p-6 sm:p-8">
        <h2 className="text-xl font-bold text-navy-900 font-heading mb-2">Integrated 5-Role Operations Flow</h2>
        <p className="text-sm text-ink-secondary mb-6">
          Every purchase order, payment verification, and cylinder movement follows an auditable enterprise chain.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[
            { step: '01', role: 'Super Admin', desc: 'Publishes daily state pricing, approves distributors & sets discount rules.' },
            { step: '02', role: 'Distributor', desc: 'Creates filled & empty cylinder POs at locked rates and initiates payment.' },
            { step: '03', role: 'Accounts Dept.', desc: 'Audits transaction UTR/proof, approves payment & issues Tax Invoice.' },
            { step: '04', role: 'C&F Agent', desc: 'Allocates depot stock, assigns dealer, vehicle & generates delivery challan.' },
            { step: '05', role: 'Dealer', desc: 'Receives shipment, confirms POD & updates domestic/commercial stock.' },
          ].map((item) => (
            <div key={item.step} className="p-4 rounded-lg bg-slate-50 border border-surface-border">
              <span className="text-xs font-bold text-industrial-orange tabular-nums">STAGE {item.step}</span>
              <h3 className="text-sm font-bold text-navy-900 mt-1">{item.role}</h3>
              <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </Card>
      {/* Bharat Fuel Bottling Plants & National State Office Directory */}
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Factory className="w-5 h-5 text-industrial-orange" />
            Bharat Fuel Bottling Plants (India &amp; JV Network)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BHARAT_FUEL_CATALOG.bottlingPlants.map((plant) => (
              <div key={plant.name} className="p-4 rounded-lg bg-slate-50 border border-surface-border">
                <p className="text-sm font-bold text-navy-900">{plant.name}</p>
                <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">{plant.address}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-industrial-orange" />
            Corporate &amp; Regional State Offices
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {BHARAT_FUEL_CATALOG.corporateOffices.map((off) => (
              <div key={off.label} className="p-3.5 rounded-lg bg-orange-50/50 border border-orange-200/70">
                <p className="text-xs font-bold text-industrial-orange">{off.label}</p>
                <p className="text-xs text-navy-900 mt-1 leading-relaxed">{off.address}</p>
              </div>
            ))}
            {BHARAT_FUEL_CATALOG.stateOffices.map((st) => (
              <div key={st.state} className="p-3.5 rounded-lg bg-slate-50 border border-surface-border">
                <p className="text-xs font-bold text-navy-900">{st.state} State Office</p>
                <p className="text-xs text-ink-secondary mt-1 leading-relaxed">{st.address}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function ProductsPage() {
  const { products, emptyTiers } = useAppStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-industrial-orange">Bharat Fuel Product Portfolio</p>
        <h1 className="text-3xl font-extrabold text-navy-900 font-heading mt-1">
          LPG Cylinder Grades, ALDS Auto Gas &amp; Empty Shell Procurement
        </h1>
        <p className="text-sm text-ink-secondary mt-2 max-w-3xl">
          Bharat Fuel provides domestic (4 kg, 6 kg, 10 kg, 12 kg, 14.2 kg, 15 kg), hotel/commercial (17 kg, 21 kg, 33 kg), and heavy industrial (43 kg, 47 kg &amp; LOT/VOT) cylinders alongside Auto LPG Dispensing Stations (40–50% cheaper than petrol).
        </p>
      </div>

      {/* Segment Breakdown from bharatfuel.co.in */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {BHARAT_FUEL_CATALOG.businessDivisions.slice(0, 4).map((seg) => (
          <Card key={seg.title} className="p-5 border-t-2 border-t-industrial-orange">
            <p className="text-[11px] font-bold uppercase tracking-wider text-industrial-orange">{seg.sizes}</p>
            <h3 className="text-base font-bold text-navy-900 font-heading mt-1">{seg.title}</h3>
            <p className="text-xs text-ink-secondary mt-2 leading-relaxed">{seg.summary}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {products.map((p) => (
          <Card key={p.id} className="p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-navy-900 text-white">
                  {p.category}
                </span>
                <span className="text-xs font-mono text-ink-secondary">{p.sku}</span>
              </div>
              <h3 className="text-lg font-bold text-navy-900 font-heading">{p.name}</h3>
              <p className="text-sm text-ink-secondary mt-2 leading-relaxed">{p.description}</p>
              <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100 text-xs">
                <div>
                  <span className="text-ink-secondary block">Net LPG Capacity</span>
                  <span className="font-semibold text-navy-900">{p.capacity}</span>
                </div>
                <div>
                  <span className="text-ink-secondary block">Approx. Tare Weight</span>
                  <span className="font-semibold text-navy-900 tabular-nums">{p.tareWeightKg} kg</span>
                </div>
                <div>
                  <span className="text-ink-secondary block">Valve Specification</span>
                  <span className="font-semibold text-navy-900">{p.valveType}</span>
                </div>
                <div>
                  <span className="text-ink-secondary block">Base Empty Shell (Demo)</span>
                  <span className="font-semibold text-navy-900 tabular-nums">{formatINR(p.baseEmptyPrice)}</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Empty Cylinder Bulk Pricing Table */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-bold text-navy-900 font-heading flex items-center gap-2">
              <Cylinder className="w-5 h-5 text-industrial-orange" />
              Empty Cylinder Bulk Pricing Schedule (Illustrative Demo)
            </h2>
            <p className="text-xs text-ink-secondary mt-1">
              Distributors receive automatic volume-tier pricing when procuring empty 14.2 kg shells.
            </p>
          </div>
          <Link
            to="/login"
            className="text-xs font-semibold text-industrial-orange hover:underline inline-flex items-center gap-1"
          >
            Order via Distributor Portal <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto border border-surface-border rounded-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-surface-border text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                <th className="py-3 px-4">Order Quantity Slab</th>
                <th className="py-3 px-4 text-right">Price per Empty Cylinder</th>
                <th className="py-3 px-4 text-right">Procurement Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {emptyTiers.map((tier) => (
                <tr key={tier.id}>
                  <td className="py-3 px-4 font-semibold text-navy-900">{tier.label}</td>
                  <td className="py-3 px-4 text-right tabular-nums font-bold">
                    {tier.isCustomQuote ? 'Custom Quotation' : formatINR(tier.pricePerCylinder)}
                  </td>
                  <td className="py-3 px-4 text-right text-xs text-ink-secondary">
                    {tier.isCustomQuote ? 'Admin Quote Review' : 'Instant PO Generation'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {/* Bharat Fuel Bottling Plants & National State Office Directory */}
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Factory className="w-5 h-5 text-industrial-orange" />
            Bharat Fuel Bottling Plants (India &amp; JV Network)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BHARAT_FUEL_CATALOG.bottlingPlants.map((plant) => (
              <div key={plant.name} className="p-4 rounded-lg bg-slate-50 border border-surface-border">
                <p className="text-sm font-bold text-navy-900">{plant.name}</p>
                <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">{plant.address}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-industrial-orange" />
            Corporate &amp; Regional State Offices
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {BHARAT_FUEL_CATALOG.corporateOffices.map((off) => (
              <div key={off.label} className="p-3.5 rounded-lg bg-orange-50/50 border border-orange-200/70">
                <p className="text-xs font-bold text-industrial-orange">{off.label}</p>
                <p className="text-xs text-navy-900 mt-1 leading-relaxed">{off.address}</p>
              </div>
            ))}
            {BHARAT_FUEL_CATALOG.stateOffices.map((st) => (
              <div key={st.state} className="p-3.5 rounded-lg bg-slate-50 border border-surface-border">
                <p className="text-xs font-bold text-navy-900">{st.state} State Office</p>
                <p className="text-xs text-ink-secondary mt-1 leading-relaxed">{st.address}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function NetworkPage() {
  const { states, cnfAgents, dealers } = useAppStore();
  const [zoneFilter, setZoneFilter] = useState('All');

  const filteredStates = useMemo(
    () => states.filter((s) => s.active && (zoneFilter === 'All' || s.zone === zoneFilter)),
    [states, zoneFilter]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-industrial-orange">Supply Footprint</p>
          <h1 className="text-3xl font-extrabold text-navy-900 font-heading mt-1">
            Multi-State Bottling, C&amp;F &amp; Dealer Network
          </h1>
          <p className="text-sm text-ink-secondary mt-2">
            Explore active operational states, regional Carrying &amp; Forwarding depots, and authorized dealer hubs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {['All', 'East', 'West', 'Central', 'South', 'North'].map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoneFilter(z)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${
                zoneFilter === z
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-ink-secondary border-surface-border hover:bg-slate-50'
              }`}
            >
              {z}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredStates.map((st) => (
          <Card key={st.code} className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-industrial-orange" />
                <h3 className="font-heading font-bold text-navy-900">{st.name}</h3>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-ink-secondary">
                {st.zone} Zone
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
              <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
                <span className="text-ink-secondary block">Bottling Plants</span>
                <span className="text-base font-bold text-navy-900 tabular-nums">{st.bottlingPlants}</span>
              </div>
              <div className="p-2.5 rounded bg-slate-50 border border-slate-100">
                <span className="text-ink-secondary block">C&amp;F Depots</span>
                <span className="text-base font-bold text-navy-900 tabular-nums">{st.cnfCount}</span>
              </div>
            </div>
            <p className="text-xs text-ink-secondary mt-3">
              Key Districts: {st.districts.join(', ')}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Warehouse className="w-5 h-5 text-industrial-orange" />
            Regional C&amp;F Forwarding Hubs
          </h2>
          <div className="space-y-3">
            {cnfAgents.map((c) => (
              <div key={c.id} className="p-3.5 rounded-md border border-surface-border bg-slate-50/70">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <p className="text-sm font-bold text-navy-900">{c.name}</p>
                    <p className="text-xs text-ink-secondary">{c.warehouseName}</p>
                  </div>
                  <span className="text-xs font-mono font-semibold text-navy-900">{c.id}</span>
                </div>
                <p className="text-xs text-ink-secondary mt-2">
                  Location: {c.city}, {c.state} • Capacity: {c.capacityCylinders.toLocaleString('en-IN')} cylinders
                </p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Factory className="w-5 h-5 text-industrial-orange" />
            Sample Authorized Dealer Agencies
          </h2>
          <div className="space-y-3">
            {dealers.map((d) => (
              <div key={d.id} className="p-3.5 rounded-md border border-surface-border bg-slate-50/70">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <p className="text-sm font-bold text-navy-900">{d.name}</p>
                    <p className="text-xs text-ink-secondary">{d.address}</p>
                  </div>
                  <span className="text-xs font-mono font-semibold text-navy-900">{d.id}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      {/* Bharat Fuel Bottling Plants & National State Office Directory */}
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Factory className="w-5 h-5 text-industrial-orange" />
            Bharat Fuel Bottling Plants (India &amp; JV Network)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BHARAT_FUEL_CATALOG.bottlingPlants.map((plant) => (
              <div key={plant.name} className="p-4 rounded-lg bg-slate-50 border border-surface-border">
                <p className="text-sm font-bold text-navy-900">{plant.name}</p>
                <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">{plant.address}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-industrial-orange" />
            Corporate &amp; Regional State Offices
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {BHARAT_FUEL_CATALOG.corporateOffices.map((off) => (
              <div key={off.label} className="p-3.5 rounded-lg bg-orange-50/50 border border-orange-200/70">
                <p className="text-xs font-bold text-industrial-orange">{off.label}</p>
                <p className="text-xs text-navy-900 mt-1 leading-relaxed">{off.address}</p>
              </div>
            ))}
            {BHARAT_FUEL_CATALOG.stateOffices.map((st) => (
              <div key={st.state} className="p-3.5 rounded-lg bg-slate-50 border border-surface-border">
                <p className="text-xs font-bold text-navy-900">{st.state} State Office</p>
                <p className="text-xs text-ink-secondary mt-1 leading-relaxed">{st.address}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function PublicPricingPage() {
  const { pricing, priceHistory } = useAppStore();
  const [stateFilter, setStateFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const statesList = useMemo(() => ['All', ...new Set(pricing.map((p) => p.state))], [pricing]);

  const filtered = useMemo(
    () =>
      pricing.filter(
        (p) =>
          (stateFilter === 'All' || p.state === stateFilter) &&
          (categoryFilter === 'All' || p.category === categoryFilter)
      ),
    [pricing, stateFilter, categoryFilter]
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-industrial-orange">
          Daily LPG Price Index
        </p>
        <h1 className="text-3xl font-extrabold text-navy-900 font-heading mt-1">
          State-Wise Daily LPG Pricing
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Inspect daily reference rates, approved distributor discounts, and 7-day trend comparisons.
        </p>
      </div>

      <DisclaimerBanner text={BRAND.disclaimer} />

      <Card className="p-4 flex flex-wrap items-center gap-3">
        <div>
          <label className="text-xs font-semibold text-ink-secondary block mb-1">Filter by State</label>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="text-sm border border-surface-border rounded-md px-3 py-1.5 bg-white"
          >
            {statesList.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-ink-secondary block mb-1">Cylinder Category</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-sm border border-surface-border rounded-md px-3 py-1.5 bg-white"
          >
            <option value="All">All Categories</option>
            <option value="Domestic">Domestic</option>
            <option value="Commercial">Commercial</option>
          </select>
        </div>
      </Card>

      <div className="overflow-x-auto border border-surface-border rounded-lg bg-white shadow-card">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-surface-border text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              <th className="py-3.5 px-4">State</th>
              <th className="py-3.5 px-4">Cylinder Type</th>
              <th className="py-3.5 px-4 text-right">Reference Price</th>
              <th className="py-3.5 px-4 text-right">Distributor Discount</th>
              <th className="py-3.5 px-4 text-right">Final Price</th>
              <th className="py-3.5 px-4 text-right">Prev. Day</th>
              <th className="py-3.5 px-4 text-right">Delta</th>
              <th className="py-3.5 px-4">Effective Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((row) => {
              const delta = row.referencePrice - row.previousPrice;
              const finalPrice = row.referencePrice - row.defaultDiscount;
              return (
                <tr key={row.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-semibold text-navy-900">{row.state}</td>
                  <td className="py-3.5 px-4">
                    {row.category} – {row.capacity}
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums">{formatINR(row.referencePrice)}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums text-status-success">
                    -{formatINR(row.defaultDiscount)}
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-bold text-navy-900">
                    {formatINR(finalPrice)}
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums text-ink-secondary">
                    {formatINR(row.previousPrice)}
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums">
                    {delta > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-status-danger">
                        <TrendingUp className="w-3.5 h-3.5" /> +₹{delta}
                      </span>
                    ) : delta < 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-status-success">
                        <TrendingDown className="w-3.5 h-3.5" /> -₹{Math.abs(delta)}
                      </span>
                    ) : (
                      <span className="text-xs text-ink-secondary">₹0</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-ink-secondary">{formatDateTime(row.effectiveAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Card className="p-6">
        <h2 className="text-base font-bold text-navy-900 font-heading mb-4">
          7-Day State Reference Price Trend (Illustrative Demo)
        </h2>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={priceHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} />
              <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="OdishaDom" name="Odisha Domestic 14.2kg" stroke="#101D30" strokeWidth={2} />
              <Line type="monotone" dataKey="BengalDom" name="West Bengal Domestic 14.2kg" stroke="#F97316" strokeWidth={2} />
              <Line type="monotone" dataKey="OdishaCom" name="Odisha Commercial 19kg" stroke="#16865C" strokeWidth={2} />
              <Line type="monotone" dataKey="JharkhandCom" name="Jharkhand Commercial 19kg" stroke="#2563EB" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
      {/* Bharat Fuel Bottling Plants & National State Office Directory */}
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Factory className="w-5 h-5 text-industrial-orange" />
            Bharat Fuel Bottling Plants (India &amp; JV Network)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BHARAT_FUEL_CATALOG.bottlingPlants.map((plant) => (
              <div key={plant.name} className="p-4 rounded-lg bg-slate-50 border border-surface-border">
                <p className="text-sm font-bold text-navy-900">{plant.name}</p>
                <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">{plant.address}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-industrial-orange" />
            Corporate &amp; Regional State Offices
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {BHARAT_FUEL_CATALOG.corporateOffices.map((off) => (
              <div key={off.label} className="p-3.5 rounded-lg bg-orange-50/50 border border-orange-200/70">
                <p className="text-xs font-bold text-industrial-orange">{off.label}</p>
                <p className="text-xs text-navy-900 mt-1 leading-relaxed">{off.address}</p>
              </div>
            ))}
            {BHARAT_FUEL_CATALOG.stateOffices.map((st) => (
              <div key={st.state} className="p-3.5 rounded-lg bg-slate-50 border border-surface-border">
                <p className="text-xs font-bold text-navy-900">{st.state} State Office</p>
                <p className="text-xs text-ink-secondary mt-1 leading-relaxed">{st.address}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export function BecomeDistributorPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-industrial-orange">
            Bharat Fuel Franchise • Dealer, Distributor &amp; C&amp;F
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-navy-900 font-heading">
            Partner with {BRAND.shortName} ({BRAND.parentCompany})
          </h1>
          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
            Join an established 10-year LPG network across Domestic, Commercial, Industrial &amp; Auto LPG (ALDS). Enjoy zero security deposit, lifetime free company transport, digital marketing &amp; branding support, and staff safety training.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/register"
              className="px-5 py-3 rounded-md bg-industrial-orange hover:bg-industrial-orange-hover text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              Start Partner Application <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/registration-status"
              className="px-5 py-3 rounded-md border border-surface-border bg-white text-navy-900 hover:bg-slate-50 text-sm font-semibold"
            >
              Check Existing Reference
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5">
          <img
            src="/images/warehouse-depot.jpg"
            alt="Bharat Fuel distributor cylinder warehouse"
            className="w-full h-72 object-cover rounded-lg border border-surface-border"
          />
        </div>
      </div>

      {/* Franchise Eligibility & Non-Refundable Registration Fee Criteria from bharatfuel.co.in/Criteria */}
      <Card className="p-6 space-y-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-industrial-orange">Official Franchise Criteria</span>
          <h2 className="text-xl font-bold text-navy-900 font-heading mt-1">
            Dealer, Distributor &amp; C&amp;F Eligibility &amp; Fee Schedule
          </h2>
          <p className="text-xs text-ink-secondary mt-1">
            Zero security deposit required. Agencies operate under mandatory PESO (Petroleum &amp; Explosives Safety Organization) safety norms.
          </p>
        </div>
        <div className="overflow-x-auto border border-surface-border rounded-lg">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-surface-border text-ink-secondary uppercase text-xs">
                <th className="py-3 px-4">Franchise Tier</th>
                <th className="py-3 px-4">Godown Space</th>
                <th className="py-3 px-4">Investment</th>
                <th className="py-3 px-4 text-right">Reg. Fee</th>
                <th className="py-3 px-4 text-right">GST (18%) Total</th>
                <th className="py-3 px-4">PESO &amp; Support Highlights</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {BHARAT_FUEL_CATALOG.franchiseModels.map((m) => (
                <tr key={m.role}>
                  <td className="py-3.5 px-4 font-bold text-navy-900">{m.role}</td>
                  <td className="py-3.5 px-4 text-ink-secondary">{m.space}</td>
                  <td className="py-3.5 px-4 font-semibold text-navy-900">{m.investment}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums">{m.regFee}</td>
                  <td className="py-3.5 px-4 text-right tabular-nums font-bold text-industrial-orange">{m.totalWithGst}</td>
                  <td className="py-3.5 px-4 text-xs text-ink-secondary">{m.pesoRequired}. {m.benefits}.</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {[
          { step: '1', title: 'Business & KYC Entry', desc: 'Submit entity details, GSTIN, PAN, and PESO storage license references.' },
          { step: '2', title: 'Reference Generation', desc: 'Receive an instant tracking ID (e.g., REG-2026-8841) after online submission.' },
          { step: '3', title: 'Admin Compliance Review', desc: 'Super Admin reviews uploaded documents and assigns your regional C&F depot.' },
          { step: '4', title: 'Distributor ID & Go-Live', desc: 'Receive unique ID (DIST-XX-2026-XXXX) and unlock PO, pricing & payment portals.' },
        ].map((s) => (
          <Card key={s.step} className="p-5">
            <div className="w-8 h-8 rounded bg-navy-900 text-white text-sm font-bold flex items-center justify-center mb-3">
              {s.step}
            </div>
            <h3 className="font-heading font-bold text-navy-900 text-sm">{s.title}</h3>
            <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">{s.desc}</p>
          </Card>
        ))}
      </div>
      {/* Bharat Fuel Bottling Plants & National State Office Directory */}
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Factory className="w-5 h-5 text-industrial-orange" />
            Bharat Fuel Bottling Plants (India &amp; JV Network)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BHARAT_FUEL_CATALOG.bottlingPlants.map((plant) => (
              <div key={plant.name} className="p-4 rounded-lg bg-slate-50 border border-surface-border">
                <p className="text-sm font-bold text-navy-900">{plant.name}</p>
                <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">{plant.address}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-industrial-orange" />
            Corporate &amp; Regional State Offices
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {BHARAT_FUEL_CATALOG.corporateOffices.map((off) => (
              <div key={off.label} className="p-3.5 rounded-lg bg-orange-50/50 border border-orange-200/70">
                <p className="text-xs font-bold text-industrial-orange">{off.label}</p>
                <p className="text-xs text-navy-900 mt-1 leading-relaxed">{off.address}</p>
              </div>
            ))}
            {BHARAT_FUEL_CATALOG.stateOffices.map((st) => (
              <div key={st.state} className="p-3.5 rounded-lg bg-slate-50 border border-surface-border">
                <p className="text-xs font-bold text-navy-900">{st.state} State Office</p>
                <p className="text-xs text-ink-secondary mt-1 leading-relaxed">{st.address}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

const contactSchema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  email: z.string().email('Enter a valid corporate email'),
  phone: z.string().min(10, 'Enter a valid 10-digit phone number'),
  topic: z.string().min(2, 'Select an inquiry topic'),
  message: z.string().min(10, 'Please enter at least 10 characters'),
});

export function ContactPage() {
  const toast = useToast();
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: 'Distributor / C&F Franchise Inquiry' },
  });

  const onSubmit = () => {
    setSubmitted(true);
    toast.success('Inquiry Logged', 'Our Bharat Fuel team will respond within 1 business day.');
    reset();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-industrial-orange">Get In Touch</p>
            <h1 className="text-3xl font-extrabold text-navy-900 font-heading mt-1">Contact Us — {BRAND.shortName}</h1>
            <p className="text-sm text-ink-secondary mt-2">
              {BRAND.parentCompany} — Reach our Corporate Office (Kolkata), State Offices, Bottling Plants, or 24×7 Helpline.
            </p>
          </div>
          <Card className="p-5 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <Building2 className="w-5 h-5 text-industrial-orange shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-navy-900">Corporate Office (Kolkata)</p>
                <p className="text-xs text-ink-secondary mt-0.5">{BRAND.hqAddress}</p>
                <p className="text-xs font-semibold text-navy-900 mt-2">Office Hours &amp; Pin</p>
                <p className="text-xs text-ink-secondary mt-0.5">{BRAND.officePinAddress}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{BRAND.officeHours}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-industrial-orange shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-navy-900">Call Us</p>
                <a
                  href={`tel:${BRAND.supportPhone}`}
                  className="text-xs text-ink-secondary hover:text-industrial-orange mt-0.5 tabular-nums inline-block"
                >
                  {BRAND.supportPhone}
                </a>
                <p className="text-xs font-semibold text-navy-900 mt-2">Register Complain</p>
                <a
                  href={`tel:${BRAND.complaintPhone}`}
                  className="text-xs text-ink-secondary hover:text-industrial-orange tabular-nums inline-block"
                >
                  {BRAND.complaintPhone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-industrial-orange shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-semibold text-navy-900">Email Address</p>
                <a href={`mailto:${BRAND.supportEmail}`} className="block text-xs text-ink-secondary hover:text-industrial-orange">
                  {BRAND.supportEmail}
                </a>
                <a href={`mailto:${BRAND.gmailSupport}`} className="block text-xs text-ink-secondary hover:text-industrial-orange">
                  {BRAND.gmailSupport}
                </a>
                <a href={`mailto:${BRAND.altEmail}`} className="block text-xs text-ink-secondary hover:text-industrial-orange">
                  {BRAND.altEmail}
                </a>
              </div>
            </div>
          </Card>

          <Card className="p-5 space-y-2.5 text-xs">
            <p className="font-bold text-navy-900 uppercase tracking-wider">State Offices (9 States)</p>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {BHARAT_FUEL_CATALOG.stateOffices.map((s) => (
                <div key={s.state} className="pb-2 border-b border-slate-100 last:border-0">
                  <span className="font-semibold text-navy-900">{s.state}: </span>
                  <span className="text-ink-secondary">{s.address}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card className="p-6">
            <h2 className="text-lg font-bold text-navy-900 font-heading mb-4">Contact Form — Get In Touch</h2>
            {submitted && (
              <div className="mb-4 p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Thank you. Your inquiry has been logged with the Bharat Fuel support desk.
              </div>
            )}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-ink-primary block mb-1">Full Name</label>
                  <input
                    {...register('fullName')}
                    className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                    placeholder="Your Full Name"
                  />
                  {errors.fullName && <p className="text-xs text-status-danger mt-1">{errors.fullName.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-primary block mb-1">Email Address</label>
                  <input
                    {...register('email')}
                    className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                    placeholder="info@trinetrapetroleum.com"
                  />
                  {errors.email && <p className="text-xs text-status-danger mt-1">{errors.email.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-ink-primary block mb-1">Phone Number</label>
                  <input
                    {...register('phone')}
                    className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                    placeholder="+91 89298 58040"
                  />
                  {errors.phone && <p className="text-xs text-status-danger mt-1">{errors.phone.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold text-ink-primary block mb-1">Inquiry Topic</label>
                  <select
                    {...register('topic')}
                    className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
                  >
                    <option>Distributor / C&amp;F Franchise Inquiry</option>
                    <option>Dealer Franchise / ALDS Station</option>
                    <option>Domestic / Hotel / Industrial LPG</option>
                    <option>Plant Joint Venture &amp; Bulk Supply</option>
                    <option>Register Complaint (+91-8906942207)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-primary block mb-1">Message</label>
                <textarea
                  {...register('message')}
                  rows={4}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                  placeholder="Share your state, city, service requirement, or complaint details..."
                />
                {errors.message && <p className="text-xs text-status-danger mt-1">{errors.message.message}</p>}
              </div>

              <Button type="submit" variant="accent">
                Submit Now
              </Button>
            </form>
          </Card>
        </div>
      </div>
      {/* Bharat Fuel Bottling Plants & National State Office Directory */}
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Factory className="w-5 h-5 text-industrial-orange" />
            Bottling Plant Addresses
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {BHARAT_FUEL_CATALOG.bottlingPlants.map((plant) => (
              <div key={plant.name} className="p-4 rounded-lg bg-slate-50 border border-surface-border">
                <p className="text-sm font-bold text-navy-900">{plant.name}</p>
                <p className="text-xs text-ink-secondary mt-1.5 leading-relaxed">{plant.address}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-lg font-bold text-navy-900 font-heading mb-4 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-industrial-orange" />
            Corporate Office &amp; State Offices
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {BHARAT_FUEL_CATALOG.corporateOffices.map((off) => (
              <div key={off.label} className="p-3.5 rounded-lg bg-orange-50/50 border border-orange-200/70">
                <p className="text-xs font-bold text-industrial-orange">{off.label}</p>
                <p className="text-xs text-navy-900 mt-1 leading-relaxed">{off.address}</p>
              </div>
            ))}
            {BHARAT_FUEL_CATALOG.stateOffices.map((st) => (
              <div key={st.state} className="p-3.5 rounded-lg bg-slate-50 border border-surface-border">
                <p className="text-xs font-bold text-navy-900">{st.state} State Office</p>
                <p className="text-xs text-ink-secondary mt-1 leading-relaxed">{st.address}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

