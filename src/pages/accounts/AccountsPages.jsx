import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  FileCheck2,
  IndianRupee,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime, formatINR } from '../../utils/formatters';
import { DataTable } from '../../components/tables/DataTable';
import {
  Button,
  Card,
  MetricCard,
  Modal,
  PageHeader,
  StatusBadge,
} from '../../components/ui/Primitives';
import { useToast } from '../../components/ui/ToastProvider';

export function AccountsDashboard() {
  const { payments, purchaseOrders, verifyPayment } = useAppStore();
  const toast = useToast();
  const [inspectPay, setInspectPay] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const totalReceived = payments
    .filter((p) => p.accountsStatus === 'Approved')
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingPayments = payments.filter((p) => p.accountsStatus === 'Pending Verification');
  const rejectedPayments = payments.filter((p) => p.accountsStatus === 'Rejected');

  const outstandingAmount = purchaseOrders
    .filter((po) => ['Approved', 'Awaiting Payment'].includes(po.status))
    .reduce((sum, po) => sum + po.totalAmount, 0);

  const methodChart = useMemo(() => {
    const map = {};
    payments.forEach((p) => {
      map[p.method] = (map[p.method] || 0) + p.amount;
    });
    return Object.entries(map).map(([method, amount]) => ({
      method: method.replace(' (NEFT/RTGS)', ''),
      Amount: amount,
    }));
  }, [payments]);

  const handleApprove = (payment) => {
    verifyPayment(payment.id, 'Approved');
    toast.success(
      `Payment Approved: ${payment.id}`,
      `PO ${payment.poId} routed to C&F and Tax Invoice generated automatically.`
    );
    setInspectPay(null);
  };

  const handleReject = () => {
    if (!rejectionReason.trim()) {
      toast.error('Rejection Reason Required', 'Enter a clear reason before rejecting a payment.');
      return;
    }
    verifyPayment(inspectPay.id, 'Rejected', rejectionReason.trim());
    toast.info(`Payment Rejected: ${inspectPay.id}`, 'Distributor notified and PO reverted to Awaiting Payment.');
    setRejectionReason('');
    setInspectPay(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accounts & Payment Reconciliation"
        subtitle="Verify incoming distributor remittances, manage rejections, and trigger automated invoice issuance."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Approved Collections"
          value={formatINR(totalReceived)}
          subtitle={`${payments.filter((p) => p.accountsStatus === 'Approved').length} verified receipts`}
          icon={IndianRupee}
        />
        <MetricCard
          title="Pending Verification"
          value={pendingPayments.length}
          subtitle={formatINR(pendingPayments.reduce((s, p) => s + p.amount, 0))}
          icon={Clock}
          accent
        />
        <MetricCard
          title="Outstanding Receivables"
          value={formatINR(outstandingAmount)}
          subtitle="Approved POs awaiting payment"
          icon={CreditCard}
        />
        <MetricCard
          title="Rejected Transactions"
          value={rejectedPayments.length}
          subtitle="Requires distributor resubmission"
          icon={AlertCircle}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-4">
            Pending Payment Verification Queue
          </h3>
          {pendingPayments.length === 0 ? (
            <p className="text-sm text-ink-secondary py-8 text-center">
              All submitted payments have been verified.
            </p>
          ) : (
            <div className="space-y-3">
              {pendingPayments.map((pay) => (
                <div
                  key={pay.id}
                  className="p-4 rounded-lg border border-orange-200 bg-orange-50/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-navy-900">{pay.id}</span>
                      <StatusBadge status={pay.gatewayStatus} />
                      <StatusBadge status={pay.accountsStatus} />
                    </div>
                    <p className="text-xs text-ink-primary font-semibold mt-1">
                      {pay.distributorName} • PO {pay.poId}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {pay.method} • Ref: <span className="font-mono">{pay.transactionRef}</span> •{' '}
                      <strong className="text-navy-900">{formatINR(pay.amount)}</strong>
                    </p>
                  </div>
                  <Button variant="primary" size="sm" onClick={() => setInspectPay(pay)}>
                    <Eye className="w-3.5 h-3.5" /> Verify Proof
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-5 p-5">
          <h3 className="text-sm font-bold text-navy-900 font-heading mb-4">
            Collections by Payment Channel (INR)
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={methodChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="method" tick={{ fontSize: 10, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip formatter={(v) => formatINR(v)} />
                <Bar dataKey="Amount" fill="#101D30" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Verification Modal */}
      <Modal
        open={Boolean(inspectPay)}
        onClose={() => {
          setInspectPay(null);
          setRejectionReason('');
        }}
        title={`Payment Verification — ${inspectPay?.id}`}
        subtitle={`Purchase Order ${inspectPay?.poId} • ${inspectPay?.distributorName}`}
        size="md"
        footer={
          inspectPay?.accountsStatus === 'Pending Verification' ? (
            <>
              <Button variant="danger" onClick={handleReject}>
                <XCircle className="w-4 h-4" /> Reject Payment
              </Button>
              <Button variant="success" onClick={() => handleApprove(inspectPay)}>
                <CheckCircle2 className="w-4 h-4" /> Approve &amp; Generate Invoice
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={() => setInspectPay(null)}>
              Close
            </Button>
          )
        }
      >
        {inspectPay && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-4 rounded-lg bg-slate-50 border border-surface-border">
              <div>
                <span className="text-ink-secondary block">PO Amount</span>
                <strong className="text-sm text-navy-900 tabular-nums">{formatINR(inspectPay.poAmount)}</strong>
              </div>
              <div>
                <span className="text-ink-secondary block">Paid Amount</span>
                <strong className="text-sm text-status-success tabular-nums">{formatINR(inspectPay.amount)}</strong>
              </div>
              <div>
                <span className="text-ink-secondary block">Payment Method</span>
                <span className="font-semibold text-navy-900">{inspectPay.method}</span>
              </div>
              <div>
                <span className="text-ink-secondary block">UTR / Transaction ID</span>
                <span className="font-mono font-bold text-navy-900">{inspectPay.transactionRef}</span>
              </div>
              <div>
                <span className="text-ink-secondary block">Gateway Status</span>
                <div className="mt-0.5"><StatusBadge status={inspectPay.gatewayStatus} /></div>
              </div>
              <div>
                <span className="text-ink-secondary block">Accounts Status</span>
                <div className="mt-0.5"><StatusBadge status={inspectPay.accountsStatus} /></div>
              </div>
            </div>

            <div className="p-3 rounded border border-surface-border flex items-center justify-between">
              <span className="font-medium text-navy-900">Attached Payment Proof: {inspectPay.proofFile}</span>
              <span className="text-ink-secondary">{formatDateTime(inspectPay.paidAt)}</span>
            </div>

            {inspectPay.accountsStatus === 'Pending Verification' && (
              <div>
                <label className="text-xs font-semibold block mb-1">
                  Rejection Reason (Mandatory if rejecting)
                </label>
                <textarea
                  rows={2}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g. UTR mismatch or short settlement amount..."
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export function AccountsVerificationPage() {
  const { payments, verifyPayment, ensurePaymentReceipt } = useAppStore();
  const toast = useToast();
  const [inspect, setInspect] = useState(null);
  const [reason, setReason] = useState('');

  const handleReceiptDownload = async (payRow) => {
    const { documentService } = await import('../../services/documentService');
    const rcpt = ensurePaymentReceipt(payRow.id);
    if (rcpt?.error) {
      toast.error('Receipt Blocked', rcpt.error);
      return;
    }
    documentService.downloadPdf('payment_receipt', rcpt, rcpt.receiptNumber);
    toast.success(`Payment Receipt Downloaded`, `${rcpt.receiptNumber}.pdf (verified by Accounts)`);
  };

  const columns = useMemo(
    () => [
      { accessorKey: 'id', header: 'Payment ID', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
      { accessorKey: 'poId', header: 'PO Ref', cell: (i) => <span className="font-mono">{i.getValue()}</span> },
      { accessorKey: 'distributorName', header: 'Distributor / Dealer' },
      { accessorKey: 'method', header: 'Method' },
      { accessorKey: 'transactionRef', header: 'Transaction Ref', cell: (i) => <span className="font-mono text-xs">{i.getValue()}</span> },
      { accessorKey: 'amount', header: 'Amount', cell: (i) => <span className="font-bold tabular-nums">{formatINR(i.getValue())}</span> },
      { accessorKey: 'gatewayStatus', header: 'Gateway', cell: (i) => <StatusBadge status={i.getValue()} /> },
      { accessorKey: 'accountsStatus', header: 'Accounts', cell: (i) => <StatusBadge status={i.getValue()} /> },
      {
        id: 'act',
        header: 'Actions',
        cell: ({ row }) => (
          <div className="flex flex-wrap items-center gap-1.5">
            <Button variant="secondary" size="sm" onClick={() => setInspect(row.original)}>
              <FileCheck2 className="w-3.5 h-3.5" /> Inspect
            </Button>
            {row.original.accountsStatus === 'Approved' ? (
              <Button variant="primary" size="sm" onClick={() => handleReceiptDownload(row.original)}>
                Receipt PDF
              </Button>
            ) : (
              <span className="text-[11px] text-amber-700 font-medium px-2">Verify First</span>
            )}
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment Approvals & Verification"
        subtitle="Audit gateway confirmations and offline remittance proofs before releasing orders to C&F."
      />
      <Card className="p-5">
        <DataTable data={payments} columns={columns} exportFilename="accounts-payment-ledger.csv" />
      </Card>

      <Modal
        open={Boolean(inspect)}
        onClose={() => {
          setInspect(null);
          setReason('');
        }}
        title={`Inspect ${inspect?.id}`}
        size="md"
        footer={
          inspect?.accountsStatus === 'Pending Verification' ? (
            <>
              <Button
                variant="danger"
                onClick={() => {
                  if (!reason.trim()) {
                    toast.error('Mandatory Reason', 'Provide a rejection reason.');
                    return;
                  }
                  verifyPayment(inspect.id, 'Rejected', reason.trim());
                  toast.info(`Rejected ${inspect.id}`);
                  setInspect(null);
                  setReason('');
                }}
              >
                Reject
              </Button>
              <Button
                variant="success"
                onClick={() => {
                  verifyPayment(inspect.id, 'Approved');
                  toast.success(`Approved ${inspect.id}`, 'Invoice generated & PO forwarded to C&F.');
                  setInspect(null);
                }}
              >
                Approve &amp; Issue Invoice
              </Button>
            </>
          ) : (
            <Button variant="secondary" onClick={() => setInspect(null)}>Close</Button>
          )
        }
      >
        {inspect && (
          <div className="space-y-3 text-xs">
            <p><strong>Distributor:</strong> {inspect.distributorName}</p>
            <p><strong>PO Reference:</strong> {inspect.poId} (PO Total {formatINR(inspect.poAmount)})</p>
            <p><strong>Amount Paid:</strong> {formatINR(inspect.amount)} via {inspect.method}</p>
            <p><strong>Transaction Ref:</strong> <span className="font-mono">{inspect.transactionRef}</span></p>
            <p><strong>Proof Document:</strong> {inspect.proofFile}</p>
            {inspect.rejectionReason && (
              <p className="text-status-danger"><strong>Rejection Reason:</strong> {inspect.rejectionReason}</p>
            )}
            {inspect.accountsStatus === 'Pending Verification' && (
              <div>
                <label className="font-semibold block mb-1">Rejection Reason (if rejecting)</label>
                <input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter discrepancy notes..."
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                />
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export function AccountsReconciliationPage() {
  const { payments } = useAppStore();
  return (
    <div className="space-y-6">
      <PageHeader
        title="Gateway & Accounts Reconciliation"
        subtitle="Compare payment gateway settlement status against internal Accounts ledger approval."
      />
      <Card className="p-5">
        <DataTable
          data={payments}
          columns={[
            { accessorKey: 'id', header: 'Payment ID', cell: (i) => <span className="font-mono font-bold">{i.getValue()}</span> },
            { accessorKey: 'poId', header: 'PO Ref' },
            { accessorKey: 'amount', header: 'Amount', cell: (i) => formatINR(i.getValue()) },
            { accessorKey: 'gatewayStatus', header: 'Gateway Status', cell: (i) => <StatusBadge status={i.getValue()} /> },
            { accessorKey: 'accountsStatus', header: 'Internal Accounts', cell: (i) => <StatusBadge status={i.getValue()} /> },
            { accessorKey: 'reviewedBy', header: 'Verified By', cell: (i) => i.getValue() || 'Pending' },
          ]}
          exportFilename="payment-reconciliation.csv"
        />
      </Card>
    </div>
  );
}

