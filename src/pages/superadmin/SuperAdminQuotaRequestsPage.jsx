import React, { useState, useEffect } from 'react';
import { quotaRequestService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import GlassCard from '../../components/common/GlassCard';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import {
  IoCheckmarkCircleOutline,
  IoCloseCircleOutline,
  IoTimeOutline,
  IoRefreshOutline,
  IoSearchOutline,
  IoShieldCheckmarkOutline,
  IoPersonOutline,
  IoMailOutline
} from 'react-icons/io5';

const SuperAdminQuotaRequestsPage = () => {
  const { toast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Review Modal
  const [selectedReq, setSelectedReq] = useState(null);
  const [reviewAction, setReviewAction] = useState('approve'); // 'approve' | 'reject'
  const [approvedCount, setApprovedCount] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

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
      toast.error('Failed to load quota requests docket');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReview = (req, action) => {
    setSelectedReq(req);
    setReviewAction(action);
    setApprovedCount(req.requestedAdditional);
    setReviewNotes('');
    setShowReviewModal(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!selectedReq) return;

    try {
      setSubmittingReview(true);
      await quotaRequestService.reviewRequest(selectedReq._id, {
        action: reviewAction,
        approvedAdditional: reviewAction === 'approve' ? Number(approvedCount) : undefined,
        reviewNotes: reviewNotes.trim()
      });

      toast.success(
        reviewAction === 'approve'
          ? `Quota extension inquiry approved! Limit updated for ${selectedReq.admin?.name}.`
          : 'Quota request inquiry rejected.'
      );
      setShowReviewModal(false);
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to review quota inquiry');
    } finally {
      setSubmittingReview(false);
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      r.admin?.name?.toLowerCase().includes(term) ||
      r.admin?.email?.toLowerCase().includes(term) ||
      r.resourceType?.toLowerCase().includes(term) ||
      r.reason?.toLowerCase().includes(term)
    );
  });

  const columns = [
    {
      header: 'Administrator',
      render: (row) => (
        <div className="d-flex align-items-center gap-2">
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              backgroundColor: '#EFF6FF',
              color: '#1D4ED8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.82rem',
              flexShrink: 0
            }}
          >
            {row.admin?.name ? row.admin.name.charAt(0).toUpperCase() : 'A'}
          </div>
          <div>
            <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '0.88rem' }}>
              {row.admin?.name || 'Administrator'}
            </div>
            <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
              {row.admin?.email}
            </div>
          </div>
        </div>
      )
    },
    {
      header: 'Resource Wing',
      render: (row) => (
        <span
          className="badge"
          style={{
            backgroundColor: '#F1F5F9',
            color: '#0F172A',
            fontWeight: 700,
            fontSize: '0.75rem',
            textTransform: 'uppercase'
          }}
        >
          {row.resourceType}
        </span>
      )
    },
    {
      header: 'Quota Adjustment',
      render: (row) => (
        <div>
          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0F172A' }}>
            Current: {row.currentLimit} ➔ Requested: <span style={{ color: '#0D9488' }}>+{row.requestedAdditional}</span>
          </div>
          <small className="text-muted" style={{ fontSize: '0.74rem' }}>
            New Proposed Ceiling: <strong>{row.currentLimit + row.requestedAdditional}</strong>
          </small>
        </div>
      )
    },
    {
      header: 'Reason / Justification',
      render: (row) => (
        <span
          style={{
            fontSize: '0.82rem',
            color: '#334155',
            maxWidth: '260px',
            display: 'inline-block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}
          title={row.reason}
        >
          {row.reason}
        </span>
      )
    },
    {
      header: 'Status',
      render: (row) => (
        <span
          className={`badge ${
            row.status === 'approved'
              ? 'bg-success'
              : row.status === 'rejected'
              ? 'bg-danger'
              : 'bg-warning text-dark'
          }`}
          style={{ textTransform: 'capitalize', fontWeight: 700, fontSize: '0.74rem' }}
        >
          {row.status}
        </span>
      )
    },
    {
      header: 'Action / Review',
      align: 'right',
      render: (row) => (
        row.status === 'pending' ? (
          <div className="d-flex align-items-center justify-content-end gap-1.5">
            <button
              onClick={() => handleOpenReview(row, 'approve')}
              className="btn btn-sm btn-success d-flex align-items-center gap-1"
              style={{ fontSize: '0.74rem', fontWeight: 700, padding: '0.24rem 0.6rem' }}
            >
              <IoCheckmarkCircleOutline size={14} /> Approve & Expand
            </button>
            <button
              onClick={() => handleOpenReview(row, 'reject')}
              className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1"
              style={{ fontSize: '0.74rem', fontWeight: 700, padding: '0.24rem 0.6rem' }}
            >
              <IoCloseCircleOutline size={14} /> Reject
            </button>
          </div>
        ) : (
          <span style={{ fontSize: '0.76rem', color: '#64748B' }}>
            Reviewed by {row.reviewedBy?.name || 'SuperAdmin'}
          </span>
        )
      )
    }
  ];

  return (
    <div>
      <PageHeader
        title="Quota Inquiries & Capacity Extension Docket"
        subtitle="Review, approve, or reject capacity expansion inquiries submitted by hospital administrators when their entity quotas are reached."
        actionButton={
          <button
            onClick={fetchRequests}
            className="btn btn-outline-secondary d-flex align-items-center gap-1.5"
            style={{ fontWeight: 600, padding: '0.45rem 0.9rem', borderRadius: '8px' }}
          >
            <IoRefreshOutline size={17} /> Refresh Docket
          </button>
        }
      />

      <GlassCard className="p-4 mb-4">
        {/* Filter Controls */}
        <div className="row g-3 align-items-center mb-3">
          <div className="col-12 col-md-5">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <IoSearchOutline size={16} className="text-muted" />
              </span>
              <input
                type="text"
                className="form-control form-control-custom border-start-0"
                placeholder="Search inquiries by admin name, email, resource type..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-12 col-sm-6 col-md-3">
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Inquiry Statuses</option>
              <option value="pending">Pending Inquiries Only</option>
              <option value="approved">Approved Inquiries</option>
              <option value="rejected">Rejected Inquiries</option>
            </select>
          </div>
        </div>

        {/* DataTable with Chakra UI pagination */}
        <DataTable
          columns={columns}
          data={filteredRequests}
          loading={loading}
          emptyMessage="No quota expansion inquiries found in this queue."
        />
      </GlassCard>

      {/* REVIEW & APPROVAL MODAL */}
      <Modal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        title={reviewAction === 'approve' ? 'Approve Quota Extension' : 'Reject Quota Extension'}
      >
        <form onSubmit={handleSubmitReview}>
          <div className="p-3 mb-3 rounded-2" style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0' }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0F172A' }}>
              {selectedReq?.admin?.name} ({selectedReq?.admin?.email})
            </div>
            <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '0.2rem' }}>
              Resource Wing: <strong style={{ textTransform: 'uppercase' }}>{selectedReq?.resourceType}</strong> | Current Limit: <strong>{selectedReq?.currentLimit}</strong>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '0.35rem' }}>
              <strong>Admin Reason:</strong> "{selectedReq?.reason}"
            </div>
          </div>

          {reviewAction === 'approve' && (
            <div className="mb-3">
              <label className="form-label" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
                Additional Units to Approve <span style={{ color: '#E11D48' }}>*</span>
              </label>
              <input
                type="number"
                min="1"
                required
                value={approvedCount}
                onChange={(e) => setApprovedCount(e.target.value)}
                className="form-control-custom"
              />
              <small className="text-success d-block mt-1" style={{ fontSize: '0.76rem', fontWeight: 600 }}>
                ➔ New total limit will automatically become: {(selectedReq?.currentLimit || 0) + (Number(approvedCount) || 0)}
              </small>
            </div>
          )}

          <div className="mb-4">
            <label className="form-label" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
              Review Remarks / Executive Note
            </label>
            <textarea
              rows={2}
              placeholder={reviewAction === 'approve' ? 'e.g. Approved based on department wing expansion.' : 'e.g. Budget ceiling reached.'}
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
              className="form-control-custom"
            />
          </div>

          <div className="d-flex justify-content-end gap-2 pt-2" style={{ borderTop: '1px solid #E2E8F0' }}>
            <button
              type="button"
              onClick={() => setShowReviewModal(false)}
              className="btn-secondary-custom"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submittingReview}
              className={`btn ${reviewAction === 'approve' ? 'btn-success' : 'btn-danger'} d-flex align-items-center gap-1.5`}
              style={{ fontWeight: 700 }}
            >
              {submittingReview
                ? 'Processing...'
                : reviewAction === 'approve'
                ? `Confirm & Add +${approvedCount} to Limit`
                : 'Confirm Rejection'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SuperAdminQuotaRequestsPage;
