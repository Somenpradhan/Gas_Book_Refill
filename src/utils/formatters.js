export function formatINR(amount, decimals = 0) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(num);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-IN').format(Number(value || 0));
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function downloadCSV(filename, rows) {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const PO_STATUSES = [
  'Draft',
  'Submitted',
  'Under Review',
  'Approved',
  'Awaiting Payment',
  'Payment Under Verification',
  'Payment Approved',
  'Assigned to C&F',
  'Ready for Dispatch',
  'Dispatched',
  'Delivered',
  'Completed',
  'Cancelled',
  'Rejected',
  'On Hold',
];

export function getStatusBadgeStyle(status) {
  const map = {
    Draft: 'bg-slate-100 text-slate-700 border-slate-200',
    Submitted: 'bg-blue-50 text-blue-700 border-blue-200',
    'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
    'Pending Verification': 'bg-amber-50 text-amber-700 border-amber-200',
    Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Awaiting Payment': 'bg-orange-50 text-orange-700 border-orange-200',
    'Payment Under Verification': 'bg-purple-50 text-purple-700 border-purple-200',
    'Payment Approved': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Gateway Confirmed': 'bg-teal-50 text-teal-700 border-teal-200',
    'Assigned to C&F': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'Ready for Dispatch': 'bg-cyan-50 text-cyan-700 border-cyan-200',
    Dispatched: 'bg-sky-50 text-sky-700 border-sky-200',
    Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Completed: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    Paid: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    Cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
    Rejected: 'bg-red-50 text-red-700 border-red-200',
    Suspended: 'bg-red-50 text-red-700 border-red-200',
    'Gateway Failed': 'bg-red-50 text-red-700 border-red-200',
    'On Hold': 'bg-yellow-50 text-yellow-800 border-yellow-200',
  };
  return map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
}

