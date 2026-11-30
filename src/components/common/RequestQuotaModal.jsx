import React, { useState } from 'react';
import Modal from './Modal';
import { quotaRequestService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import {
  IoAddCircleOutline,
  IoAlertCircleOutline,
  IoShieldCheckmarkOutline
} from 'react-icons/io5';

const RequestQuotaModal = ({
  isOpen,
  onClose,
  resourceType = 'doctors',
  resourceLabel = 'Doctors',
  currentLimit = 0,
  currentUsage = 0,
  onSuccess
}) => {
  const { toast } = useToast();
  const [requestedAdditional, setRequestedAdditional] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const additionalNum = Number(requestedAdditional) || 0;
  const newTotal = currentLimit + additionalNum;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!additionalNum || additionalNum <= 0) {
      toast.error('Please specify how many additional units you need.');
      return;
    }
    if (!reason.trim()) {
      toast.error('Please provide a reason or justification for the expansion inquiry.');
      return;
    }

    try {
      setSubmitting(true);
      await quotaRequestService.createRequest({
        resourceType,
        requestedAdditional: additionalNum,
        reason: reason.trim()
      });

      toast.success(
        `Quota extension inquiry for +${additionalNum} ${resourceLabel} submitted to SuperAdmin.`,
        { title: 'Inquiry Sent' }
      );
      setRequestedAdditional('');
      setReason('');
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit quota inquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Request Quota Extension: ${resourceLabel}`}
    >
      <form onSubmit={handleSubmit}>
        <div
          className="p-3 mb-3 rounded-2"
          style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECDD3' }}
        >
          <div className="d-flex align-items-center gap-2 mb-1">
            <IoAlertCircleOutline size={18} color="#DC2626" />
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#991B1B' }}>
              Quota Capacity Reached
            </span>
          </div>
          <div style={{ fontSize: '0.78rem', color: '#7F1D1D', lineHeight: 1.5 }}>
            Your allocated capacity for <strong>{resourceLabel}</strong> has reached its maximum ceiling ({currentUsage} / {currentLimit} used). You cannot add more without SuperAdmin approval.
          </div>
        </div>

        {/* Current status display */}
        <div className="row g-2 mb-3">
          <div className="col-6">
            <div className="p-2 rounded border bg-light text-center">
              <small className="text-muted d-block" style={{ fontSize: '0.74rem' }}>Currently In Use</small>
              <strong style={{ fontSize: '1.1rem', color: '#0F172A' }}>{currentUsage}</strong>
            </div>
          </div>
          <div className="col-6">
            <div className="p-2 rounded border bg-light text-center">
              <small className="text-muted d-block" style={{ fontSize: '0.74rem' }}>Current Allowed Limit</small>
              <strong style={{ fontSize: '1.1rem', color: '#0F172A' }}>{currentLimit}</strong>
            </div>
          </div>
        </div>

        {/* Input Additional Units */}
        <div className="mb-3">
          <label className="form-label" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
            Additional {resourceLabel} Needed <span style={{ color: '#E11D48' }}>*</span>
          </label>
          <input
            type="number"
            min="1"
            required
            placeholder="e.g. 3"
            value={requestedAdditional}
            onChange={(e) => setRequestedAdditional(e.target.value)}
            className="form-control-custom"
          />
          {additionalNum > 0 && (
            <small className="text-success d-block mt-1" style={{ fontSize: '0.76rem', fontWeight: 600 }}>
              ➔ New proposed limit will be: {newTotal} {resourceLabel} (Previous: {currentLimit} + Requested: {additionalNum})
            </small>
          )}
        </div>

        {/* Reason / Justification */}
        <div className="mb-4">
          <label className="form-label" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
            Operational Justification / Inquiry Reason <span style={{ color: '#E11D48' }}>*</span>
          </label>
          <textarea
            required
            rows={3}
            placeholder="Explain why your hospital wing or clinical department needs this extra capacity..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="form-control-custom"
          />
          <small className="text-muted d-block mt-1" style={{ fontSize: '0.72rem' }}>
            This enquiry will be sent directly to the SuperAdmin's review docket.
          </small>
        </div>

        {/* Actions */}
        <div className="d-flex justify-content-end gap-2 pt-2" style={{ borderTop: '1px solid #E2E8F0' }}>
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary-custom"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary-custom d-flex align-items-center gap-1.5"
          >
            <IoShieldCheckmarkOutline size={16} />
            {submitting ? 'Submitting Inquiry...' : 'Send Inquiry to SuperAdmin'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default RequestQuotaModal;
