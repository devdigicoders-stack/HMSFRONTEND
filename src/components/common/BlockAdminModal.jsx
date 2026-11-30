import React, { useState } from 'react';
import Modal from './Modal';
import { useToast } from '../../context/ToastContext';
import { userService } from '../../services/api';
import { IoAlertCircleOutline, IoLockClosedOutline } from 'react-icons/io5';

const BlockAdminModal = ({ isOpen, onClose, admin, onSuccess }) => {
  const { toast } = useToast();
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !admin) return null;

  const isAlreadyBlocked = admin.status === 'blocked';

  const handleAction = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (isAlreadyBlocked) {
        await userService.blockAdmin(admin._id, { unblock: true });
        toast.success(`Administrator "${admin.name}" has been unblocked successfully`);
      } else {
        await userService.blockAdmin(admin._id, {
          unblock: false,
          blockReason: reason.trim() || 'Suspended by Super Administrator'
        });
        toast.success(`Administrator "${admin.name}" has been blocked and restricted`);
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update administrative restriction status');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isAlreadyBlocked ? `Unblock Administrator: ${admin.name}` : `Block Administrator: ${admin.name}`}
    >
      <form onSubmit={handleAction}>
        {isAlreadyBlocked ? (
          <div>
            <div className="p-3 mb-3 rounded-2" style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0' }}>
              <div className="d-flex align-items-center gap-2 mb-1">
                <IoAlertCircleOutline size={20} color="#16A34A" />
                <span style={{ fontWeight: 700, color: '#166534', fontSize: '0.9rem' }}>
                  Restore Administrator Full Access
                </span>
              </div>
              <p style={{ fontSize: '0.82rem', color: '#15803D', margin: 0 }}>
                Unblocking will restore <b>{admin.name}</b>'s ability to log in and manage allocated hospital resources, doctors, beds, and staff.
              </p>
            </div>
            {admin.blockReason && (
              <div style={{ fontSize: '0.8rem', color: '#64748B', marginBottom: '1rem' }}>
                Previous suspension reason: <i>"{admin.blockReason}"</i>
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="p-3 mb-3 rounded-2" style={{ backgroundColor: '#FFF1F2', border: '1px solid #FECDD3' }}>
              <div className="d-flex align-items-center gap-2 mb-1">
                <IoLockClosedOutline size={20} color="#E11D48" />
                <span style={{ fontWeight: 700, color: '#9F1239', fontSize: '0.9rem' }}>
                  Immediate Administrative Suspension
                </span>
              </div>
              <p style={{ fontSize: '0.82rem', color: '#BE123C', margin: 0 }}>
                Blocking <b>{admin.name}</b> will immediately revoke active login tokens, restrict database write operations, and prevent access across hospital modules.
              </p>
            </div>

            <div className="mb-4">
              <label className="form-label" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
                Reason for Blocking / Governance Violation Note <span style={{ color: '#E11D48' }}>*</span>
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Policy non-compliance, Unauthorized department allocation, Temporary security audit"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="form-control-custom"
              />
            </div>
          </div>
        )}

        <div className="d-flex justify-content-end gap-2 pt-3" style={{ borderTop: '1px solid #E2E8F0' }}>
          <button type="button" onClick={onClose} className="btn-secondary-custom">
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary-custom"
            style={{
              backgroundColor: isAlreadyBlocked ? '#16A34A' : '#E11D48',
              borderColor: isAlreadyBlocked ? '#16A34A' : '#E11D48'
            }}
          >
            {submitting
              ? isAlreadyBlocked ? 'Unblocking...' : 'Blocking...'
              : isAlreadyBlocked ? 'Confirm Unblock Admin' : 'Confirm Block & Suspend'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default BlockAdminModal;
