import React, { useMemo, useState } from 'react';
import { Edit3, Plus, TrendingDown, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BRAND, ROLES } from '../../config/brand';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime, formatINR } from '../../utils/formatters';
import {
  Button,
  Card,
  DisclaimerBanner,
  Modal,
  PageHeader,
} from '../../components/ui/Primitives';
import { useToast } from '../../components/ui/ToastProvider';

export function PricingModule() {
  const {
    currentUser,
    pricing,
    priceHistory,
    states,
    getEffectiveDiscount,
    updateDailyPrice,
    addPricingEntry,
  } = useAppStore();
  const toast = useToast();

  const isAdmin = currentUser?.role === ROLES.SUPER_ADMIN;
  const distributorId = currentUser?.role === ROLES.DISTRIBUTOR ? currentUser.entityId : null;

  const [stateFilter, setStateFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [capacityFilter, setCapacityFilter] = useState('All');

  const [editingRow, setEditingRow] = useState(null);
  const [newPriceInput, setNewPriceInput] = useState('');
  const [sourceRefInput, setSourceRefInput] = useState('');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newEntry, setNewEntry] = useState({
    state: 'Odisha',
    category: 'Domestic',
    capacity: '14.2 kg',
    referencePrice: 950,
    defaultDiscount: 300,
    sourceRef: 'Manual Demo Schedule',
  });

  const filteredPricing = useMemo(() => {
    return pricing.filter(
      (p) =>
        (stateFilter === 'All' || p.state === stateFilter) &&
        (categoryFilter === 'All' || p.category === categoryFilter) &&
        (capacityFilter === 'All' || p.capacity === capacityFilter)
    );
  }, [pricing, stateFilter, categoryFilter, capacityFilter]);

  const comparisonData = useMemo(() => {
    return filteredPricing.slice(0, 8).map((p) => {
      const customDisc = distributorId ? getEffectiveDiscount(distributorId, p.category, p.referencePrice) : null;
      const appliedDisc = customDisc !== null ? customDisc : p.defaultDiscount;
      return {
        name: `${p.state.slice(0, 3).toUpperCase()} ${p.capacity}`,
        Reference: p.referencePrice,
        FinalPrice: Math.max(0, p.referencePrice - appliedDisc),
      };
    });
  }, [filteredPricing, distributorId, getEffectiveDiscount]);

  const openEdit = (row) => {
    setEditingRow(row);
    setNewPriceInput(String(row.referencePrice));
    setSourceRefInput(row.sourceRef);
  };

  const handleSavePrice = (e) => {
    e.preventDefault();
    const num = Number(newPriceInput);
    if (!num || num <= 0) {
      toast.error('Invalid Price', 'Enter a positive reference price.');
      return;
    }
    updateDailyPrice(editingRow.id, num, sourceRefInput);
    toast.success(
      'Daily Rate Published',
      `${editingRow.state} ${editingRow.category} (${editingRow.capacity}) updated to ${formatINR(num)}. Existing confirmed POs retain locked rates.`
    );
    setEditingRow(null);
  };

  const handleAddEntry = (e) => {
    e.preventDefault();
    addPricingEntry(newEntry);
    toast.success('State Pricing Added', `${newEntry.state} ${newEntry.category} ${newEntry.capacity} added.`);
    setAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="State-Wise Daily LPG Pricing"
        subtitle="Daily reference pricing schedule, approved distributor discounts, and historical price snapshots."
        actions={
          isAdmin && (
            <Button variant="accent" onClick={() => setAddModalOpen(true)}>
              <Plus className="w-4 h-4" /> Add State Pricing
            </Button>
          )
        }
      />

      <DisclaimerBanner text={BRAND.disclaimer} />

      {/* Filters */}
      <Card className="p-4 flex flex-wrap items-end gap-4">
        <div>
          <label className="text-xs font-semibold text-ink-secondary block mb-1">State</label>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="text-sm border border-surface-border rounded-md px-3 py-2 bg-white"
          >
            <option value="All">All States</option>
            {[...new Set(pricing.map((p) => p.state))].map((s) => (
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
            className="text-sm border border-surface-border rounded-md px-3 py-2 bg-white"
          >
            <option value="All">All Categories</option>
            <option value="Domestic">Domestic</option>
            <option value="Commercial">Commercial</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold text-ink-secondary block mb-1">Capacity</label>
          <select
            value={capacityFilter}
            onChange={(e) => setCapacityFilter(e.target.value)}
            className="text-sm border border-surface-border rounded-md px-3 py-2 bg-white"
          >
            <option value="All">All Capacities</option>
            <option value="5 kg">5 kg</option>
            <option value="14.2 kg">14.2 kg</option>
            <option value="19 kg">19 kg</option>
            <option value="47.5 kg">47.5 kg</option>
          </select>
        </div>

        <div className="ml-auto text-xs text-ink-secondary">
          Formula: <span className="font-semibold text-navy-900">Final Price = Reference Price − Approved Discount</span>
        </div>
      </Card>

      {/* Pricing Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-surface-border text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                <th className="py-3.5 px-4">State</th>
                <th className="py-3.5 px-4">Cylinder Type</th>
                <th className="py-3.5 px-4 text-right">Reference Price</th>
                <th className="py-3.5 px-4 text-right">Approved Discount</th>
                <th className="py-3.5 px-4 text-right">Final Price</th>
                <th className="py-3.5 px-4 text-right">Prev. Day</th>
                <th className="py-3.5 px-4 text-right">Daily Change</th>
                <th className="py-3.5 px-4">Effective Time</th>
                {isAdmin && <th className="py-3.5 px-4 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPricing.map((row) => {
                const customDisc = distributorId
                  ? getEffectiveDiscount(distributorId, row.category, row.referencePrice)
                  : null;
                const appliedDisc = customDisc !== null ? customDisc : row.defaultDiscount;
                const finalPrice = Math.max(0, row.referencePrice - appliedDisc);
                const diff = row.referencePrice - row.previousPrice;

                return (
                  <tr key={row.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-semibold text-navy-900">{row.state}</td>
                    <td className="py-3.5 px-4">
                      {row.category} – {row.capacity}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums">{formatINR(row.referencePrice)}</td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-status-success">
                      -{formatINR(appliedDisc)}
                      {customDisc !== null && (
                        <span className="block text-[10px] text-ink-secondary">Distributor Tier</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums font-bold text-navy-900">
                      {formatINR(finalPrice)}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-ink-secondary">
                      {formatINR(row.previousPrice)}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums">
                      {diff > 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-status-danger">
                          <TrendingUp className="w-3.5 h-3.5" /> +₹{diff}
                        </span>
                      ) : diff < 0 ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-status-success">
                          <TrendingDown className="w-3.5 h-3.5" /> -₹{Math.abs(diff)}
                        </span>
                      ) : (
                        <span className="text-xs text-ink-secondary">₹0</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink-secondary">{formatDateTime(row.effectiveAt)}</td>
                    {isAdmin && (
                      <td className="py-3.5 px-4 text-right">
                        <Button variant="secondary" size="sm" onClick={() => openEdit(row)}>
                          <Edit3 className="w-3.5 h-3.5" /> Update
                        </Button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-4">
            State-Wise Reference vs Final Purchase Price
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Reference" fill="#101D30" radius={[3, 3, 0, 0]} />
                <Bar dataKey="FinalPrice" name="Net Distributor Price" fill="#F97316" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-4">
            7-Day Reference Rate Trend (Illustrative)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={priceHistory}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="OdishaDom" name="OD 14.2kg" stroke="#101D30" strokeWidth={2} />
                <Line type="monotone" dataKey="BengalDom" name="WB 14.2kg" stroke="#F97316" strokeWidth={2} />
                <Line type="monotone" dataKey="OdishaCom" name="OD 19kg" stroke="#16865C" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Admin Edit Daily Price Modal */}
      <Modal
        open={Boolean(editingRow)}
        onClose={() => setEditingRow(null)}
        title={`Update Daily Reference Price — ${editingRow?.state}`}
        subtitle={`${editingRow?.category} (${editingRow?.capacity}) • Existing POs preserve locked price snapshots`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditingRow(null)}>
              Cancel
            </Button>
            <Button type="submit" form="update-price-form" variant="accent">
              Publish Daily Rate
            </Button>
          </>
        }
      >
        <form id="update-price-form" onSubmit={handleSavePrice} className="space-y-4">
          <div>
            <label className="text-xs font-semibold block mb-1">Previous Reference Price</label>
            <input
              disabled
              value={editingRow ? formatINR(editingRow.referencePrice) : ''}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-slate-50 tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">New Reference Price (INR)</label>
            <input
              type="number"
              required
              min="1"
              value={newPriceInput}
              onChange={(e) => setNewPriceInput(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Pricing Source Reference</label>
            <input
              type="text"
              value={sourceRefInput}
              onChange={(e) => setSourceRefInput(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
            />
          </div>
        </form>
      </Modal>

      {/* Admin Add Pricing Entry Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add State LPG Pricing Entry"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="add-price-form" variant="accent">
              Save Rate
            </Button>
          </>
        }
      >
        <form id="add-price-form" onSubmit={handleAddEntry} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold block mb-1">State</label>
            <select
              value={newEntry.state}
              onChange={(e) => setNewEntry({ ...newEntry, state: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
            >
              {states.filter((s) => s.active).map((s) => (
                <option key={s.code} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1">Category</label>
              <select
                value={newEntry.category}
                onChange={(e) => setNewEntry({ ...newEntry, category: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
              >
                <option value="Domestic">Domestic</option>
                <option value="Commercial">Commercial</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Capacity</label>
              <select
                value={newEntry.capacity}
                onChange={(e) => setNewEntry({ ...newEntry, capacity: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
              >
                <option value="5 kg">5 kg</option>
                <option value="14.2 kg">14.2 kg</option>
                <option value="19 kg">19 kg</option>
                <option value="47.5 kg">47.5 kg</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1">Reference Price (INR)</label>
              <input
                type="number"
                required
                value={newEntry.referencePrice}
                onChange={(e) => setNewEntry({ ...newEntry, referencePrice: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Default Discount (INR)</label>
              <input
                type="number"
                required
                value={newEntry.defaultDiscount}
                onChange={(e) => setNewEntry({ ...newEntry, defaultDiscount: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
              />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}

