import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Plus,
  RefreshCw,
  Wrench,
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import {
  Button,
  Card,
  EmptyState,
  MetricCard,
  Modal,
  PageHeader,
  StatusBadge,
} from '../../components/ui/Primitives';
import { documentService } from '../../services/documentService';

const COMPLAINT_CATEGORIES = [
  'Valve Problem',
  'Cylinder Damage',
  'Leakage',
  'Missing Cylinder',
  'Quantity Mismatch',
  'Other',
];

const CAPACITIES = ['19.2 kg', '21 kg', '13.5 kg', '15 kg', '14.2 kg', '19 kg', '5 kg', '47.5 kg'];

export default function ComplaintsExchangeModule({ dealerScoped = false }) {
  const {
    currentUser,
    complaints,
    purchaseOrders,
    dealers,
    submitComplaint,
    resolveComplaintAndExchange,
  } = useAppStore();

  const [newOpen, setNewOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [toast, setToast] = useState('');

  const [form, setForm] = useState({
    dealerId: currentUser?.entityId || dealers?.[0]?.id || '',
    dealerName: currentUser?.entityName || dealers?.[0]?.name || 'JAYJI BIZ',
    poId: '',
    invoiceNumber: '',
    vehicleNumber: '',
    capacity: '19.2 kg',
    category: 'Valve Problem',
    complaintQuantity: 1,
    description: '',
    imageName: '',
    date: new Date().toISOString().slice(0, 10),
  });

  const [reviewForm, setReviewForm] = useState({
    status: 'Exchange Approved',
    assignedStaff: 'Senthil Kumar (Plant Inspection Team)',
    exchangeApprovedQty: 1,
    resolutionNote: '',
  });

  const scopedList = useMemo(() => {
    if (!dealerScoped || !currentUser?.entityId) return complaints || [];
    const nameLower = (currentUser.entityName || '').toLowerCase();
    return (complaints || []).filter(
      (c) => c.dealerId === currentUser.entityId || c.dealerName?.toLowerCase() === nameLower
    );
  }, [complaints, dealerScoped, currentUser]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const dlr = dealers.find((d) => d.id === form.dealerId);
    const created = submitComplaint({
      ...form,
      dealerName: dlr?.name || form.dealerName,
    });
    if (created) {
      setToast(`Complaint ${created.id} submitted (${form.category} × ${form.complaintQuantity}). Logged separately in Document Centre.`);
      setNewOpen(false);
      setForm((f) => ({ ...f, description: '', vehicleNumber: '', poId: '', invoiceNumber: '' }));
      setTimeout(() => setToast(''), 4000);
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    resolveComplaintAndExchange(reviewTarget.id, reviewForm);
    setToast(`Updated ${reviewTarget.id} to ${reviewForm.status}. Cylinder Exchange Note generated.`);
    setReviewTarget(null);
    setTimeout(() => setToast(''), 4000);
  };

  const downloadComplaintPdf = (cmp, isExchange = false) => {
    const docNum = isExchange ? cmp.exchangeNoteNumber || `EXN-${cmp.id.slice(4)}` : cmp.id;
    documentService.downloadPdf(
      'operational',
      {
        title: isExchange ? 'Cylinder Exchange Authorisation Note' : 'Cylinder Complaint Report',
        docNumber: docNum,
        date: cmp.date,
        plantName: 'Chittoor Bottling Plant (TPPL)',
        location: cmp.dealerName,
        employeeName: cmp.assignedStaff,
        fields: {
          'Dealer Name': cmp.dealerName,
          'Related Order / PO': cmp.poId || 'Direct Depot Claim',
          'Linked Invoice': cmp.invoiceNumber || 'Not Linked',
          'Vehicle Number': cmp.vehicleNumber || 'N/A',
          'Cylinder Capacity': cmp.capacity,
          'Issue Category': cmp.category,
          'Reported Qty': `${cmp.complaintQuantity} Cylinder(s)`,
          'Exchange Approved Qty': `${cmp.exchangeApprovedQty || 0} Cylinder(s)`,
          Status: cmp.status,
          'Attachment / Evidence': cmp.imageName || 'Field Inspection Note',
        },
        notes: `${cmp.description}${cmp.resolutionNote ? `\nResolution: ${cmp.resolutionNote}` : ''}`,
      },
      docNum
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cylinder Complaints & Exchange Management"
        subtitle="Track valve faults, damaged cylinders, leakage & quantity mismatches separately from GST billing and issue traceable Exchange Notes."
        actions={
          <Button variant="primary" onClick={() => setNewOpen(true)}>
            <Plus className="w-4 h-4" /> Report Cylinder Problem / Exchange
          </Button>
        }
      />

      {toast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard title="Total Logged Complaints" value={scopedList.length} icon={AlertCircle} />
        <MetricCard
          title="Pending Review"
          value={scopedList.filter((c) => c.status === 'Under Review').length}
          icon={Wrench}
          accent
        />
        <MetricCard
          title="Approved Exchanges (Nos)"
          value={scopedList.reduce((a, c) => a + Number(c.exchangeApprovedQty || 0), 0)}
          icon={RefreshCw}
        />
      </div>

      {scopedList.length === 0 ? (
        <Card className="p-5">
          <EmptyState
            icon={Wrench}
            title="No cylinder complaints logged"
            description="Report valve defects, leakage, or cylinder damage here to receive an authorised replacement note."
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {scopedList.map((cmp) => (
            <Card key={cmp.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-navy-900">{cmp.id}</span>
                    <StatusBadge status={cmp.category} />
                    <StatusBadge status={cmp.status} />
                    {cmp.exchangeNoteNumber && (
                      <span className="text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200">
                        Exchange Note: {cmp.exchangeNoteNumber}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-ink-secondary">
                    <strong>{cmp.dealerName}</strong> • Date: {cmp.date} • Vehicle: <strong>{cmp.vehicleNumber || 'N/A'}</strong> • PO: <strong>{cmp.poId || '—'}</strong> • Invoice: <strong>{cmp.invoiceNumber || '—'}</strong>
                  </div>
                  <div className="text-xs font-semibold text-navy-900">
                    Affected: {cmp.complaintQuantity} × {cmp.capacity} ({cmp.exchangeApprovedQty ? `${cmp.exchangeApprovedQty} exchange approved` : 'Exchange pending review'})
                  </div>
                  <p className="text-xs text-navy-800">{cmp.description}</p>
                  {cmp.resolutionNote && (
                    <p className="text-xs text-emerald-800 bg-emerald-50/70 p-2 rounded-lg border border-emerald-200">
                      <strong>Resolution ({cmp.assignedStaff}):</strong> {cmp.resolutionNote}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => downloadComplaintPdf(cmp, false)}>
                    <Download className="w-3.5 h-3.5" /> Complaint Report PDF
                  </Button>
                  {cmp.exchangeNoteNumber && (
                    <Button size="sm" variant="secondary" onClick={() => downloadComplaintPdf(cmp, true)}>
                      <Download className="w-3.5 h-3.5" /> Exchange Note PDF
                    </Button>
                  )}
                  {!dealerScoped && cmp.status === 'Under Review' && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => {
                        setReviewTarget(cmp);
                        setReviewForm({
                          status: 'Exchange Approved',
                          assignedStaff: 'Senthil Kumar (Chittoor Inspection Team)',
                          exchangeApprovedQty: cmp.complaintQuantity,
                          resolutionNote: '',
                        });
                      }}
                    >
                      Review & Approve Exchange
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Submit Complaint Modal */}
      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="Report Damaged Cylinder / Valve Problem / Exchange Request"
        subtitle="Creates a tracked operational record without altering the statutory Tax Invoice totals."
      >
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Dealer</label>
              <select
                value={form.dealerId}
                onChange={(e) => setForm({ ...form, dealerId: e.target.value })}
                disabled={dealerScoped}
                className="w-full px-3 py-2 rounded-lg border border-surface-border bg-white"
              >
                {dealers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Complaint Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border bg-white"
              >
                {COMPLAINT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Capacity</label>
              <select
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border bg-white"
              >
                {CAPACITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Affected Qty *</label>
              <input
                type="number"
                min={1}
                required
                value={form.complaintQuantity}
                onChange={(e) => setForm({ ...form, complaintQuantity: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border font-tabular"
              />
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Vehicle Number</label>
              <input
                value={form.vehicleNumber}
                onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value.toUpperCase() })}
                placeholder="TN10CE6727"
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Related PO (Optional)</label>
              <select
                value={form.poId}
                onChange={(e) => setForm({ ...form, poId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border bg-white"
              >
                <option value="">None / Select PO</option>
                {purchaseOrders.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.distributorName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Photo Attachment</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setForm({ ...form, imageName: e.target.files?.[0]?.name || '' })}
                className="w-full text-xs text-ink-secondary"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-navy-900 mb-1">Issue Description *</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the valve issue, leakage, or damaged shell serial..."
              className="w-full px-3 py-2 rounded-lg border border-surface-border"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setNewOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Submit Complaint
            </Button>
          </div>
        </form>
      </Modal>

      {/* Admin Review & Exchange Modal */}
      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={reviewTarget ? `Review & Exchange Authorisation — ${reviewTarget.id}` : ''}
      >
        {reviewTarget && (
          <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-navy-900 mb-1">Decision Status</label>
                <select
                  value={reviewForm.status}
                  onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-surface-border"
                >
                  <option value="Exchange Approved">Exchange Approved</option>
                  <option value="Resolved">Resolved (No Replacement)</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-navy-900 mb-1">Exchange Qty Approved</label>
                <input
                  type="number"
                  min={0}
                  max={reviewTarget.complaintQuantity}
                  value={reviewForm.exchangeApprovedQty}
                  onChange={(e) => setReviewForm({ ...reviewForm, exchangeApprovedQty: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-surface-border font-tabular"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Assigned Plant / Field Staff</label>
              <input
                required
                value={reviewForm.assignedStaff}
                onChange={(e) => setReviewForm({ ...reviewForm, assignedStaff: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
            <div>
              <label className="block font-semibold text-navy-900 mb-1">Resolution Summary *</label>
              <textarea
                required
                rows={2}
                value={reviewForm.resolutionNote}
                onChange={(e) => setReviewForm({ ...reviewForm, resolutionNote: e.target.value })}
                placeholder="Approved 1 replacement cylinder on next Chittoor dispatch..."
                className="w-full px-3 py-2 rounded-lg border border-surface-border"
              />
            </div>
            <div className="pt-2 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setReviewTarget(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Decision & Generate Note
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
