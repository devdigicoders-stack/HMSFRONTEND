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
  IoMailOutline,
  IoEyeOutline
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

  // View Dossier Modal State
  const [viewingReq, setViewingReq] = useState(null);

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
        <div className="d-flex align-items-center justify-content-end gap-1.5" style={{ whiteSpace: 'nowrap' }}>
          <button
            type="button"
            onClick={() => setViewingReq(row)}
            className="btn btn-sm btn-light border d-inline-flex align-items-center gap-1"
            style={{ fontSize: '0.74rem', fontWeight: 650, padding: '0.24rem 0.55rem' }}
            title="View Full Enquiry Dossier"
          >
            <IoEyeOutline size={14} color="#0D9488" /> View
          </button>
          {row.status === 'pending' ? (
            <>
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
            </>
          ) : (
            <span style={{ fontSize: '0.74rem', color: '#64748B' }}>
              Reviewed by {row.reviewedBy?.name || 'SuperAdmin'}
            </span>
          )}
        </div>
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

      {/* View Full Enquiry Dossier Modal */}
      {viewingReq && (
        <Modal
          isOpen={!!viewingReq}
          onClose={() => setViewingReq(null)}
          title="Hospital Quota Expansion Inquiry Dossier"
        >
          <div>
            {/* Admin identity header */}
            <div className="p-3 mb-3 rounded-2 border d-flex align-items-center justify-content-between" style={{ backgroundColor: '#F8FAFC' }}>
              <div className="d-flex align-items-center gap-2.5">
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    backgroundColor: '#E0F2FE',
                    color: '#0369A1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700
                  }}
                >
                  {viewingReq.admin?.name?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div>
                  <strong style={{ fontSize: '0.92rem', color: '#0F172A' }}>{viewingReq.admin?.name}</strong>
                  <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                    {viewingReq.admin?.email} • {viewingReq.admin?.phone || 'No phone'}
                  </div>
                </div>
              </div>
              <span
                className={`badge ${
                  viewingReq.status === 'approved'
                    ? 'bg-success'
                    : viewingReq.status === 'rejected'
                    ? 'bg-danger'
                    : 'bg-warning text-dark'
                }`}
                style={{ textTransform: 'capitalize', fontWeight: 700, fontSize: '0.75rem' }}
              >
                {viewingReq.status}
              </span>
            </div>

            {/* Quota details */}
            <div className="row g-2 mb-3">
              <div className="col-4">
                <div className="p-2.5 rounded border text-center bg-light">
                  <small className="text-muted d-block" style={{ fontSize: '0.72rem' }}>Resource Wing</small>
                  <strong style={{ fontSize: '0.86rem', color: '#0F172A', textTransform: 'uppercase' }}>
                    {viewingReq.resourceType}
                  </strong>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2.5 rounded border text-center bg-light">
                  <small className="text-muted d-block" style={{ fontSize: '0.72rem' }}>Current Quota</small>
                  <strong style={{ fontSize: '1rem', color: '#64748B' }}>
                    {viewingReq.currentLimit}
                  </strong>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2.5 rounded border text-center" style={{ backgroundColor: '#F0FDFA', borderColor: '#99F6E4' }}>
                  <small className="text-muted d-block" style={{ fontSize: '0.72rem' }}>Requested Extra</small>
                  <strong style={{ fontSize: '1.05rem', color: '#0D9488' }}>
                    +{viewingReq.requestedAdditional}
                  </strong>
                </div>
              </div>
            </div>

            {/* Ceiling target */}
            <div className="p-2.5 mb-3 rounded border text-center bg-white">
              <span style={{ fontSize: '0.82rem', color: '#334155' }}>
                New Proposed Capacity Limit: <strong>{viewingReq.currentLimit + viewingReq.requestedAdditional}</strong>
              </span>
            </div>

            {/* Administrator reason */}
            <div className="mb-3">
              <label className="form-label-custom mb-1" style={{ fontSize: '0.8rem' }}>Administrator's Stated Reason / Business Need</label>
              <div
                className="p-3 rounded border"
                style={{
                  backgroundColor: '#FFFFFF',
                  fontSize: '0.84rem',
                  color: '#1E293B',
                  lineHeight: 1.6,
                  maxHeight: '160px',
                  overflowY: 'auto'
                }}
              >
                {viewingReq.reason}
              </div>
            </div>

            {/* SuperAdmin notes if processed */}
            {viewingReq.status !== 'pending' && (
              <div
                className="p-3 mb-3 rounded-2 border"
                style={{
                  backgroundColor: viewingReq.status === 'approved' ? '#F0FDF4' : '#FEF2F2',
                  borderColor: viewingReq.status === 'approved' ? '#BBF7D0' : '#FECDD3'
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-1">
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: viewingReq.status === 'approved' ? '#15803D' : '#991B1B' }}>
                    Decision: {viewingReq.status === 'approved' ? `Approved (+${viewingReq.approvedAdditional ?? viewingReq.requestedAdditional})` : 'Declined'}
                  </span>
                  <small style={{ fontSize: '0.72rem', color: '#64748B' }}>
                    Reviewed: {viewingReq.reviewedAt ? new Date(viewingReq.reviewedAt).toLocaleString() : ''}
                  </small>
                </div>
                {viewingReq.reviewNotes && (
                  <div style={{ fontSize: '0.78rem', color: '#475569', fontStyle: 'italic', marginTop: '0.2rem' }}>
                    Review Remarks: "{viewingReq.reviewNotes}"
                  </div>
                )}
              </div>
            )}

            {/* Timestamps */}
            <div className="d-flex justify-content-between text-muted pt-2 border-top" style={{ fontSize: '0.74rem' }}>
              <span>Submitted: {new Date(viewingReq.createdAt).toLocaleString()}</span>
              <span>Ref ID: #{viewingReq._id}</span>
            </div>

            <div className="d-flex justify-content-between align-items-center mt-3 pt-2">
              <button
                type="button"
                onClick={() => setViewingReq(null)}
                className="btn btn-light border"
                style={{ fontSize: '0.84rem', fontWeight: 650 }}
              >
                Close
              </button>
              {viewingReq.status === 'pending' && (
                <div className="d-flex gap-2">
                  <button
                    onClick={() => {
                      const reqCopy = viewingReq;
                      setViewingReq(null);
                      handleOpenReview(reqCopy, 'reject');
                    }}
                    className="btn btn-sm btn-outline-danger"
                    style={{ fontWeight: 700 }}
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => {
                      const reqCopy = viewingReq;
                      setViewingReq(null);
                      handleOpenReview(reqCopy, 'approve');
                    }}
                    className="btn btn-sm btn-success"
                    style={{ fontWeight: 700 }}
                  >
                    Approve & Expand
                  </button>
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SuperAdminQuotaRequestsPage;
