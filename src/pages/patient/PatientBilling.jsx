import React, { useEffect, useState } from 'react';
import { billingService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import GlassCard from '../../components/common/GlassCard';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';

const PatientBilling = () => {
  const { toast } = useToast();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        setLoading(true);
        const res = await billingService.getInvoices({ limit: 100 });
        setInvoices(res.data?.invoices || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load billing records.');
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, []);

  const columns = [
    { header: 'Invoice', render: (i) => <strong style={{ fontFamily: 'monospace' }}>{i.invoiceNumber}</strong> },
    { header: 'Category', render: (i) => i.category },
    { header: 'Description', render: (i) => i.description },
    { header: 'Total', render: (i) => <strong>₹{Number(i.amount || 0).toLocaleString('en-IN')}</strong> },
    { header: 'Paid', render: (i) => <span className="text-success">₹{Number(i.paidAmount || 0).toLocaleString('en-IN')}</span> },
    { header: 'Outstanding', render: (i) => <strong>₹{Math.max(0, i.amount - i.paidAmount).toLocaleString('en-IN')}</strong> },
    { header: 'Status', render: (i) => <StatusBadge status={i.status} /> }
  ];

  return (
    <div>
      <PageHeader title="My Billing" subtitle="View only your hospital invoices and payment status" />
      <GlassCard>
        <DataTable columns={columns} data={invoices} loading={loading} emptyMessage="No billing records found." />
      </GlassCard>
    </div>
  );
};

export default PatientBilling;
