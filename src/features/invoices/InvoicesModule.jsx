import React, { useMemo, useState } from 'react';
import { Download, Eye, FileText } from 'lucide-react';
import { ROLES } from '../../config/brand';
import { useAppStore } from '../../store/useAppStore';
import { formatDate, formatINR } from '../../utils/formatters';
import { downloadInvoicePdf } from '../../utils/invoicePdf';
import { DataTable } from '../../components/tables/DataTable';
import { Button, Card, PageHeader, StatusBadge } from '../../components/ui/Primitives';
import { InvoicePreviewModal } from '../../components/common/InvoicePreviewModal';

export function InvoicesModule() {
  const { invoices, currentUser } = useAppStore();
  const [typeFilter, setTypeFilter] = useState('All');
  const [previewInvoice, setPreviewInvoice] = useState(null);

  const scopedInvoices = useMemo(() => {
    let list = invoices;
    if (currentUser?.role === ROLES.DISTRIBUTOR) {
      list = list.filter((i) => i.distributorId === currentUser.entityId);
    }
    if (typeFilter !== 'All') {
      list = list.filter((i) => i.invoiceType === typeFilter);
    }
    return list;
  }, [invoices, currentUser, typeFilter]);

  const columns = useMemo(
    () => [
      {
        accessorKey: 'invoiceNumber',
        header: 'Invoice No.',
        cell: (info) => <span className="font-mono font-bold text-navy-900">{info.getValue()}</span>,
      },
      {
        accessorKey: 'invoiceType',
        header: 'Invoice Category',
      },
      {
        accessorKey: 'poId',
        header: 'PO Reference',
        cell: (info) => <span className="font-mono text-xs">{info.getValue()}</span>,
      },
      {
        accessorKey: 'distributorName',
        header: 'Distributor',
      },
      {
        accessorKey: 'invoiceDate',
        header: 'Date',
        cell: (info) => <span className="text-xs text-ink-secondary">{formatDate(info.getValue())}</span>,
      },
      {
        accessorKey: 'grandTotal',
        header: 'Grand Total',
        cell: (info) => <span className="font-bold tabular-nums">{formatINR(info.getValue())}</span>,
      },
      {
        accessorKey: 'paymentStatus',
        header: 'Status',
        cell: (info) => <StatusBadge status={info.getValue()} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <Button variant="secondary" size="sm" onClick={() => setPreviewInvoice(row.original)}>
              <Eye className="w-3.5 h-3.5" /> Preview
            </Button>
            <Button variant="primary" size="sm" onClick={() => downloadInvoicePdf(row.original)}>
              <Download className="w-3.5 h-3.5" /> PDF
            </Button>
          </div>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoice & Billing Center"
        subtitle="Preview, print, and download generated Domestic LPG, Commercial LPG, and Empty Cylinder invoices."
      />

      <Card className="p-5">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {['All', 'Domestic LPG Invoice', 'Commercial LPG Invoice', 'Empty Cylinder Invoice'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                typeFilter === t
                  ? 'bg-navy-900 text-white border-navy-900'
                  : 'bg-white text-ink-secondary border-surface-border hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <DataTable
          data={scopedInvoices}
          columns={columns}
          searchPlaceholder="Search by invoice no, PO reference, or distributor..."
          exportFilename="vanguard-lpg-invoices.csv"
          exportMapper={(inv) => ({
            InvoiceNumber: inv.invoiceNumber,
            Category: inv.invoiceType,
            PO: inv.poId,
            Distributor: inv.distributorName,
            Date: inv.invoiceDate,
            GrandTotal: inv.grandTotal,
            PaymentRef: inv.paymentRef,
            Status: inv.paymentStatus,
          })}
          emptyTitle="No invoices found"
          emptyDescription="Invoices are generated automatically once Accounts approves a purchase order payment."
        />
      </Card>

      <InvoicePreviewModal
        invoice={previewInvoice}
        open={Boolean(previewInvoice)}
        onClose={() => setPreviewInvoice(null)}
      />
    </div>
  );
}

