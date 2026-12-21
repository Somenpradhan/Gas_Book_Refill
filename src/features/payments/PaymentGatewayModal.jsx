import React, { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, FileUp, Landmark, Smartphone, XCircle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { formatINR } from '../../utils/formatters';
import { Button, FeedbackAlert, Modal } from '../../components/ui/Primitives';
import { useToast } from '../../components/ui/ToastProvider';

const METHODS = [
  { id: 'UPI Corporate', label: 'UPI Corporate', icon: Smartphone },
  { id: 'Net Banking', label: 'Net Banking', icon: Landmark },
  { id: 'Debit/Credit Card', label: 'Debit / Credit Card', icon: CreditCard },
  { id: 'Bank Transfer (NEFT/RTGS)', label: 'Bank Transfer (NEFT/RTGS)', icon: Landmark },
  { id: 'Approved Offline Payment', label: 'Approved Offline Payment / DD', icon: FileUp },
];

export function PaymentGatewayModal({ po, open, onClose }) {
  const { submitPayment } = useAppStore();
  const toast = useToast();

  const [method, setMethod] = useState('UPI Corporate');
  const [transactionRef, setTransactionRef] = useState(`TXN${Date.now().toString().slice(-8)}`);
  const [proofName, setProofName] = useState('Payment_Receipt_Demo.pdf');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (open && po?.id) {
      setMethod('UPI Corporate');
      setTransactionRef(`TXN${Date.now().toString().slice(-8)}`);
      setProofName('Payment_Receipt_Demo.pdf');
      setSimulateFailure(false);
      setResult(null);
    }
  }, [open, po?.id]);

  if (!po) return null;

  const handlePay = (e) => {
    e.preventDefault();
    const res = submitPayment({
      poId: po.id,
      amount: po.totalAmount,
      method,
      transactionRef: transactionRef.trim() || `TXN${Date.now().toString().slice(-8)}`,
      proofFile: proofName,
      simulateFailure,
    });
    setResult(res);
    if (simulateFailure) {
      toast.error('Gateway Payment Failed', 'Simulated gateway failure recorded. You may retry.');
    } else {
      toast.success(
        'Payment Submitted for Accounts Verification',
        `Reference ${res.id} sent to Accounts Dept. for approval.`
      );
    }
  };

  const handleClose = () => {
    setResult(null);
    setSimulateFailure(false);
    setTransactionRef(`TXN${Date.now().toString().slice(-8)}`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={`Payment Gateway — ${po.id}`}
      subtitle={`${po.distributorName} • Payable Amount: ${formatINR(po.totalAmount)}`}
      size="md"
      footer={
        result ? (
          <Button variant="primary" onClick={handleClose}>
            Done
          </Button>
        ) : (
          <>
            <Button variant="secondary" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" form="po-payment-form" variant="accent">
              Confirm &amp; Submit Payment ({formatINR(po.totalAmount)})
            </Button>
          </>
        )
      }
    >
      {result ? (
        <div className="space-y-4">
          {result.gatewayStatus === 'Gateway Failed' ? (
            <FeedbackAlert
              type="error"
              title="Gateway Transaction Declined"
              message={`Reference ${result.transactionRef} could not be processed. Order remains Awaiting Payment.`}
            />
          ) : (
            <FeedbackAlert
              type="success"
              title="Payment Recorded — Awaiting Accounts Verification"
              message={`Payment ID ${result.id} has Gateway Status "${result.gatewayStatus}" and Accounts Status "${result.accountsStatus}".`}
            />
          )}

          <div className="p-4 rounded-lg bg-slate-50 border border-surface-border text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-ink-secondary">Purchase Order</span>
              <span className="font-semibold text-navy-900">{result.poId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Method</span>
              <span className="font-semibold text-navy-900">{result.method}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Gateway Status</span>
              <span className="font-semibold text-navy-900">{result.gatewayStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Internal Accounts Approval</span>
              <span className="font-semibold text-industrial-orange">{result.accountsStatus}</span>
            </div>
          </div>
        </div>
      ) : (
        <form id="po-payment-form" onSubmit={handlePay} className="space-y-4">
          <div className="p-4 rounded-lg bg-slate-50 border border-surface-border flex items-center justify-between">
            <div>
              <p className="text-xs text-ink-secondary">PO Total Payable</p>
              <p className="text-2xl font-bold text-navy-900 tabular-nums font-heading">
                {formatINR(po.totalAmount)}
              </p>
            </div>
            <div className="text-right text-xs text-ink-secondary">
              <p className="font-semibold text-navy-900">{po.quantity} × {po.capacity}</p>
              <p>{po.category}</p>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold block mb-2">Select Payment Method (Demo Adapter)</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {METHODS.map((m) => {
                const Icon = m.icon;
                const active = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`flex items-center gap-2.5 p-2.5 rounded-md border text-left text-xs font-semibold transition-colors ${
                      active
                        ? 'border-industrial-orange bg-orange-50 text-navy-900'
                        : 'border-surface-border bg-white text-ink-secondary hover:bg-slate-50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${active ? 'text-industrial-orange' : 'text-slate-400'}`} />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold block mb-1">UTR / Transaction Reference</label>
              <input
                required
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-semibold block mb-1">Upload Payment Proof (Optional)</label>
              <input
                type="file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setProofName(file.name);
                }}
                className="w-full text-xs border border-surface-border rounded-md px-2 py-1.5 bg-white"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-ink-secondary pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => setSimulateFailure(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>Simulate payment gateway decline (for testing failure state)</span>
          </label>
        </form>
      )}
    </Modal>
  );
}

