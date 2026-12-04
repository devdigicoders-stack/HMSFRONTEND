import React, { useEffect, useState } from 'react';
import { nursingService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import GlassCard from '../../components/common/GlassCard';
import DataTable from '../../components/common/DataTable';

const NurseDutyRoster = () => {
  const { toast } = useToast();
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await nursingService.getDutyRoster(date ? { dutyDate: date } : {});
        setRoster(res.data?.roster || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load duty roster.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [date]);

  const columns = [
    { header: 'Date', render: (entry) => new Date(entry.dutyDate).toLocaleDateString('en-IN') },
    { header: 'Shift', render: (entry) => entry.shift },
    { header: 'Ward / Area', render: (entry) => entry.ward || '—' },
    { header: 'Status', render: (entry) => entry.status },
    { header: 'Handover', render: (entry) => entry.handoverNotes || '—' }
  ];

  return (
    <div>
      <PageHeader title="Duty Roster" subtitle="View your assigned shifts and ward duties" />
      <GlassCard>
        <div className="mb-3" style={{ maxWidth: 240 }}>
          <input type="date" className="form-control-custom" value={date} onChange={(event) => setDate(event.target.value)} />
        </div>
        <DataTable columns={columns} data={roster} loading={loading} emptyMessage="No duty roster assigned." />
      </GlassCard>
    </div>
  );
};

export default NurseDutyRoster;
