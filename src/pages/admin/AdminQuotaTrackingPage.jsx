import React, { useState, useEffect } from 'react';
import { quotaRequestService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import GlassCard from '../../components/common/GlassCard';
import DataTable from '../../components/common/DataTable';
import RequestQuotaModal from '../../components/common/RequestQuotaModal';
import {
  IoAddCircleOutline,
  IoTimeOutline,
  IoCheckmarkCircleOutline,
  IoCloseCircleOutline,
  IoRefreshOutline,
  IoSearchOutline,
  IoInformationCircleOutline
} from 'react-icons/io5';
import { MdAssignment, MdLocalHospital, MdHotel, MdBiotech, MdDomain, MdPeople } from 'react-icons/md';

const resourceLabels = {
  doctors: { label: 'Doctors', icon: MdLocalHospital, color: '#10B981' },
  staffs: { label: 'Staff & Lab Accounts', icon: MdPeople, color: '#0EA5E9' },
  beds: { label: 'Hospital Beds', icon: MdHotel, color: '#F59E0B' },
  departments: { label: 'Clinical Departments', icon: MdDomain, color: '#6366F1' },
  labs: { label: 'Lab Test Catalog', icon: MdBiotech, color: '#EC4899' }
};

const AdminQuotaTrackingPage = () => {
  const { toast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  // New Request Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalResource, setModalResource] = useState('doctors');

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await quotaRequestService.getRequests({
        status: statusFilter !== 'all' ? statusFilter : undefined
      });
      setRequests(res.data.requests || []);
    } catch (err) {
      toast.error('Failed to load your quota extension inquiries');
    } finally {
      setLoading(false);
    }
  };

  const openNewRequest = (type = 'doctors') => {
    setModalResource(type);
    setIsModalOpen(true);
  };

  const filteredRequests = requests.filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const type = (r.resourceType || '').toLowerCase();
    const reason = (r.reason || '').toLowerCase();
    return type.includes(q) || reason.includes(q);
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span
            className="d-inline-flex align-items-center gap-1 px-2.5 py-1 rounded-pill"
            style={{ backgroundColor: '#DCFCE7', color: '#15803D', fontSize: '0.74rem', fontWeight: 700 }}
          >
            <IoCheckmarkCircleOutline size={14} /> Approved & Added
          </span>
        );
      case 'rejected':
        return (
          <span
            className="d-inline-flex align-items-center gap-1 px-2.5 py-1 rounded-pill"
            style={{ backgroundColor: '#FEE2E2', color: '#B91C1C', fontSize: '0.74rem', fontWeight: 700 }}
          >
            <IoCloseCircleOutline size={14} /> Rejected
          </span>
        );
      default:
        return (
          <span
            className="d-inline-flex align-items-center gap-1 px-2.5 py-1 rounded-pill"
            style={{ backgroundColor: '#FEF3C7', color: '#B45309', fontSize: '0.74rem', fontWeight: 700 }}
          >
            <IoTimeOutline size={14} /> Under SuperAdmin Review
          </span>
        );
    }
  };

  const columns = [
    {
      header: 'Resource Category',
      render: (r) => {
        const meta = resourceLabels[r.resourceType] || { label: r.resourceType, icon: MdAssignment, color: '#64748B' };
        const Icon = meta.icon;
        return (
          <div className="d-flex align-items-center gap-2">
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '8px',
                backgroundColor: `${meta.color}18`,
                color: meta.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Icon size={18} />
            </div>
            <div>
              <strong style={{ fontSize: '0.86rem', color: '#0F172A' }}>{meta.label}</strong>
              <div style={{ fontSize: '0.72rem', color: '#64748B' }}>
                Ref: #{r._id ? r._id.substring(18).toUpperCase() : ''}
              </div>
            </div>
          </div>
        );
      }
    },
    {
      header: 'Requested Addition',
      render: (r) => (
        <div>
          <span
            style={{
              fontWeight: 800,
              fontSize: '0.88rem',
              color: '#0D9488',
              backgroundColor: '#CCFBF1',
              padding: '0.2rem 0.55rem',
              borderRadius: '6px'
            }}
          >
            +{r.requestedAdditional}
          </span>
          <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '0.2rem' }}>
            Base {r.currentLimit} ➔ Goal {r.newTotalLimit}
          </div>
        </div>
      )
    },
    {
      header: 'Status',
      render: (r) => getStatusBadge(r.status)
    },
    {
      header: 'SuperAdmin Decision',
      render: (r) => {
        if (r.status === 'pending') {
          return <span style={{ fontSize: '0.78rem', color: '#94A3B8' }}>Awaiting review...</span>;
        }
        if (r.status === 'approved') {
          return (
            <div>
              <strong style={{ color: '#15803D', fontSize: '0.82rem' }}>
                +{r.approvedAdditional ?? r.requestedAdditional} Quota Granted
              </strong>
              {r.reviewNotes && (
                <div style={{ fontSize: '0.73rem', color: '#64748B', fontStyle: 'italic' }}>
                  "{r.reviewNotes}"
                </div>
              )}
            </div>
          );
        }
        return (
          <div>
            <span style={{ color: '#B91C1C', fontSize: '0.82rem', fontWeight: 600 }}>Request Declined</span>
            {r.reviewNotes && (
              <div style={{ fontSize: '0.73rem', color: '#64748B', fontStyle: 'italic' }}>
                "{r.reviewNotes}"
              </div>
            )}
          </div>
        );
      }
    },
    {
      header: 'Reason / Justification',
      render: (r) => (
        <div style={{ maxWidth: '240px', fontSize: '0.78rem', color: '#334155', whiteSpace: 'normal', lineHeight: 1.4 }}>
          {r.reason}
        </div>
      )
    },
    {
      header: 'Submitted Date',
      render: (r) => (
        <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
          {new Date(r.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
        </span>
      )
    }
  ];

  return (
    <div>
      <PageHeader
        title="Quota Inquiries & Capacity Tracking"
        subtitle="Track submitted quota extension requests and inquiry decisions from Super Administrator"
        actionButton={
          <div className="d-flex align-items-center gap-2">
            <button
              onClick={() => fetchRequests()}
              className="btn btn-light border d-flex align-items-center gap-1.5"
              style={{ fontWeight: 650, fontSize: '0.82rem' }}
            >
              <IoRefreshOutline size={16} /> Refresh
            </button>
            <button
              onClick={() => openNewRequest('doctors')}
              className="btn btn-primary-custom d-flex align-items-center gap-1.5"
              style={{ fontWeight: 700 }}
            >
              <IoAddCircleOutline size={18} /> Request Extension
            </button>
          </div>
        }
      />

      {/* Info Banner */}
      <div
        className="p-3 mb-4 rounded-3 d-flex align-items-center justify-content-between flex-wrap gap-2"
        style={{ backgroundColor: '#F0FDFA', border: '1px solid #CCFBF1' }}
      >
        <div className="d-flex align-items-center gap-2.5">
          <IoInformationCircleOutline size={22} color="#0D9488" />
          <div style={{ fontSize: '0.82rem', color: '#134E4A' }}>
            Whenever any resource limit (Doctors, Beds, Staff, Departments, Labs) is exhausted, submitting an extension request here will alert the <strong>Super Administrator</strong> for review and allocation.
          </div>
        </div>
        <div className="d-flex align-items-center gap-1">
          {Object.entries(resourceLabels).map(([key, item]) => (
            <button
              key={key}
              onClick={() => openNewRequest(key)}
              className="btn btn-sm btn-white border"
              style={{ fontSize: '0.74rem', fontWeight: 600, color: item.color }}
            >
              +{item.label}
            </button>
          ))}
        </div>
      </div>

      <GlassCard>
        {/* Search & Filter Toolbar */}
        <div className="row g-3 align-items-center mb-3">
          <div className="col-12 col-md-6">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <IoSearchOutline color="#94A3B8" />
              </span>
              <input
                type="text"
                placeholder="Search requests by category or reason..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control form-control-custom border-start-0"
              />
            </div>
          </div>
          <div className="col-12 col-md-6 d-flex align-items-center justify-content-md-end gap-2">
            {['all', 'pending', 'approved', 'rejected'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-light border'}`}
                style={{ textTransform: 'capitalize', fontWeight: 600, fontSize: '0.8rem' }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Chakra style Table */}
        <DataTable
          columns={columns}
          data={filteredRequests}
          loading={loading}
          emptyMessage="No quota requests submitted yet."
        />
      </GlassCard>

      {/* Reusable Request Quota Modal */}
      <RequestQuotaModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        resourceType={modalResource}
        resourceLabel={resourceLabels[modalResource]?.label || 'Resource'}
        currentLimit={0}
        currentUsage={0}
        onSuccess={() => fetchRequests()}
      />
    </div>
  );
};

export default AdminQuotaTrackingPage;