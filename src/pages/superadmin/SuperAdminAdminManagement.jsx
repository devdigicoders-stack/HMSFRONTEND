import React, { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import { userService } from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import GlassCard from '../../components/common/GlassCard';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ActionBtn from '../../components/common/ActionButtons';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import CredentialsSuccessModal from '../../components/common/CredentialsSuccessModal';
import UserProfileModal from '../../components/common/UserProfileModal';
import AdminResetPasswordModal from '../../components/common/AdminResetPasswordModal';
import {
  IoAddOutline,
  IoSearchOutline,
  IoToggleOutline,
  IoCreateOutline,
  IoFlashOutline,
  IoEyeOutline,
  IoEyeOffOutline,
  IoKeyOutline,
  IoTrashOutline,
  IoMailOutline,
  IoCallOutline,
  IoShieldCheckmarkOutline
} from 'react-icons/io5';
import {
  handlePhoneInput,
  isValidOptionalPhone,
  PHONE_PLACEHOLDER,
  PHONE_PATTERN,
  PHONE_TITLE,
  PHONE_ERROR_MSG
} from '../../utils/phoneValidation';
import { generateStrongPassword } from '../../utils/passwordGenerator';

const SuperAdminAdminManagement = () => {
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, title: '', message: '', onConfirm: null, danger: false });

  const [selectedUser, setSelectedUser] = useState(null);
  const [newCredentials, setNewCredentials] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  // Form state
  const initialFormData = {
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'admin'
  };
  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAdmins();
  }, [page, statusFilter]);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const params = {
        role: 'admin',
        page,
        limit,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: search.trim() || undefined
      };
      const res = await userService.getUsers(params);
      setUsers(res.data.users || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      toast.error('Failed to load administrators');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchAdmins();
  };

  const handleOpenCreate = () => {
    const generatedPass = generateStrongPassword('adm');
    setFormData({
      ...initialFormData,
      password: generatedPass
    });
    setShowPassword(false);
    setShowCreateModal(true);
  };

  const handleGenerateNewPassword = () => {
    const newPass = generateStrongPassword('adm');
    setFormData((prev) => ({ ...prev, password: newPass }));
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      toast.error('Name, email, and password are required');
      return;
    }

    if (!isValidOptionalPhone(formData.phone)) {
      toast.error(PHONE_ERROR_MSG);
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        phone: formData.phone.trim(),
        role: 'admin'
      };

      const res = await userService.createUser(payload);
      toast.success('Hospital Administrator created successfully');
      setShowCreateModal(false);

      setNewCredentials({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: 'admin'
      });
      setShowSuccessModal(true);
      fetchAdmins();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create Administrator');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || '',
      status: user.status || 'active',
      role: 'admin'
    });
    setShowEditModal(true);
  };

  const handleUpdateAdmin = async (e) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error('Name is required');
      return;
    }
    if (!isValidOptionalPhone(formData.phone)) {
      toast.error(PHONE_ERROR_MSG);
      return;
    }

    try {
      setSubmitting(true);
      await userService.updateUser(selectedUser._id, {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        status: formData.status
      });
      toast.success('Administrator details updated');
      setShowEditModal(false);
      fetchAdmins();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = (user) => {
    const nextStatus = user.status === 'active' ? 'inactive' : 'active';
    setConfirmDialog({
      isOpen: true,
      title: `${nextStatus === 'active' ? 'Activate' : 'Deactivate'} Administrator`,
      message: `Are you sure you want to change ${user.name}'s status to ${nextStatus}?`,
      danger: nextStatus === 'inactive',
      onConfirm: async () => {
        try {
          await userService.toggleStatus(user._id);
          toast.success(`Admin status updated to ${nextStatus}`);
          fetchAdmins();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Action failed');
        }
      }
    });
  };

  const handleDeleteAdmin = (user) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete Administrator',
      message: `Are you sure you want to permanently delete administrator account "${user.name}" (${user.email})?`,
      danger: true,
      onConfirm: async () => {
        try {
          await userService.deleteUser(user._id);
          toast.success('Administrator account deleted');
          fetchAdmins();
        } catch (err) {
          toast.error(err.response?.data?.message || 'Delete failed');
        }
      }
    });
  };

  const columns = [
    {
      header: 'Administrator Name & Email',
      render: (row) => (
        <div className="d-flex align-items-center gap-2">
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              backgroundColor: '#ECFDF5',
              color: '#065F46',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.95rem',
              overflow: 'hidden',
              flexShrink: 0,
              border: '1.5px solid #A7F3D0'
            }}
          >
            {row?.avatar ? (
              <img
                src={row.avatar}
                alt={row.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              row?.name ? row.name.charAt(0).toUpperCase() : 'A'
            )}
          </div>
          <div>
            <div style={{ fontWeight: 700, color: '#0F172A', fontSize: '0.92rem' }}>
              {row?.name || 'Administrator'}
            </div>
            <div style={{ fontSize: '0.8rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <IoMailOutline size={13} style={{ color: '#0D9488' }} /> {row?.email}
            </div>
          </div>
        </div>
      )
    },
    {
      header: 'Role',
      render: () => (
        <span
          style={{
            fontSize: '0.74rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            padding: '0.25rem 0.65rem',
            borderRadius: '6px',
            backgroundColor: '#EFF6FF',
            color: '#1D4ED8',
            border: '1px solid #BFDBFE',
            letterSpacing: '0.03em'
          }}
        >
          Hospital Admin
        </span>
      )
    },
    {
      header: 'Phone Contact',
      render: (row) => (
        <span style={{ fontSize: '0.86rem', color: '#334155', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          {row?.phone ? (
            <>
              <IoCallOutline size={14} style={{ color: '#64748B' }} />
              {row.phone}
            </>
          ) : (
            <span style={{ color: '#94A3B8', fontStyle: 'italic' }}>Not provided</span>
          )}
        </span>
      )
    },
    {
      header: 'Account Status',
      render: (row) => <StatusBadge status={row?.status} />
    },
    {
      header: 'Created Date',
      render: (row) => (
        <span style={{ fontSize: '0.84rem', color: '#475569', fontWeight: 500 }}>
          {row?.createdAt ? new Date(row.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
        </span>
      )
    },
    {
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div className="d-flex align-items-center justify-content-end gap-1">
          <ActionBtn
            icon={IoEyeOutline}
            title="View Details"
            onClick={() => {
              setSelectedUser(row);
              setShowProfileModal(true);
            }}
          />
          <ActionBtn
            icon={IoCreateOutline}
            title="Edit Admin"
            onClick={() => handleOpenEdit(row)}
          />
          <ActionBtn
            icon={IoKeyOutline}
            title="Reset Password"
            onClick={() => {
              setSelectedUser(row);
              setShowResetModal(true);
            }}
          />
          <ActionBtn
            icon={IoToggleOutline}
            title={row?.status === 'active' ? 'Deactivate' : 'Activate'}
            onClick={() => handleToggleStatus(row)}
          />
          <ActionBtn
            icon={IoTrashOutline}
            title="Delete Admin"
            danger
            onClick={() => handleDeleteAdmin(row)}
          />
        </div>
      )
    }
  ];

  return (
    <div>
      <PageHeader
        title="Hospital Administrator Management"
        subtitle="Provision, supervise, and govern hospital administrative personnel with executive SuperAdmin privileges."
        actionButton={
          <button
            onClick={handleOpenCreate}
            className="btn-primary-custom"
          >
            <IoAddOutline size={18} /> Provision New Admin
          </button>
        }
      />

      {/* Filter and Search Bar Card */}
      <GlassCard className="mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-6">
            <form onSubmit={handleSearchSubmit} className="d-flex gap-2">
              <input
                type="text"
                placeholder="Search administrator by name, email, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-control-custom"
              />
              <button type="submit" className="btn-secondary-custom">
                <IoSearchOutline size={16} />
              </button>
            </form>
          </div>

          <div className="col-12 col-md-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="form-select-custom"
            >
              <option value="all">Status: All Status</option>
              <option value="active">Active (Authorized)</option>
              <option value="inactive">Inactive (Suspended)</option>
            </select>
          </div>

          <div className="col-12 col-md-3 text-md-end">
            <span style={{ fontSize: '0.84rem', color: '#64748B', fontWeight: 600 }}>
              Total: {total} {total === 1 ? 'Admin' : 'Admins'}
            </span>
          </div>
        </div>
      </GlassCard>

      {/* Administrators Table Card */}
      <GlassCard>
        <DataTable
          columns={columns}
          data={users}
          loading={loading}
          total={total}
          page={page}
          limit={limit}
          onPageChange={setPage}
          emptyMessage="No hospital administrators found."
        />
      </GlassCard>

      {/* CREATE ADMIN MODAL */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Provision Hospital Administrator"
      >
        <form onSubmit={handleCreateAdmin}>
          <div className="mb-3">
            <label className="form-label" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
              Full Name <span style={{ color: '#E11D48' }}>*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Dr. Arthur Mitchell"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="form-control-custom"
            />
          </div>

          <div className="mb-3">
            <label className="form-label" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
              Email Address <span style={{ color: '#E11D48' }}>*</span>
            </label>
            <input
              type="email"
              required
              placeholder="admin@hospital.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="form-control-custom"
            />
          </div>

          <div className="mb-3">
            <div className="d-flex align-items-center justify-content-between mb-1">
              <label className="form-label mb-0" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
                Initial Password <span style={{ color: '#E11D48' }}>*</span>
              </label>
              <button
                type="button"
                onClick={handleGenerateNewPassword}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#0D9488',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer'
                }}
              >
                <IoFlashOutline size={14} /> Auto-Generate
              </button>
            </div>
            <div className="position-relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="form-control-custom"
                style={{ paddingRight: '2.5rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer'
                }}
              >
                {showPassword ? <IoEyeOffOutline size={18} /> : <IoEyeOutline size={18} />}
              </button>
            </div>
            <div style={{ fontSize: '0.76rem', color: '#64748B', marginTop: '4px' }}>
              Credentials can be copied and shared directly after creation.
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
              Contact Phone (Optional)
            </label>
            <input
              type="tel"
              placeholder={PHONE_PLACEHOLDER}
              pattern={PHONE_PATTERN}
              title={PHONE_TITLE}
              value={formData.phone}
              onChange={(e) => handlePhoneInput(e, (val) => setFormData({ ...formData, phone: val }))}
              className="form-control-custom"
            />
          </div>

          <div className="d-flex justify-content-end gap-2 pt-3" style={{ borderTop: '1px solid #E2E8F0' }}>
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="btn-secondary-custom"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary-custom"
            >
              {submitting ? 'Creating...' : 'Create Administrator'}
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT ADMIN MODAL */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Administrator Details"
      >
        <form onSubmit={handleUpdateAdmin}>
          <div className="mb-3">
            <label className="form-label" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
              Full Name <span style={{ color: '#E11D48' }}>*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="form-control-custom"
            />
          </div>

          <div className="mb-3">
            <label className="form-label" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
              Email Address (Read-only)
            </label>
            <input
              type="email"
              disabled
              value={formData.email}
              className="form-control-custom"
              style={{ backgroundColor: '#F1F5F9', color: '#64748B', cursor: 'not-allowed' }}
            />
          </div>

          <div className="mb-3">
            <label className="form-label" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
              Phone Number
            </label>
            <input
              type="tel"
              placeholder={PHONE_PLACEHOLDER}
              pattern={PHONE_PATTERN}
              title={PHONE_TITLE}
              value={formData.phone}
              onChange={(e) => handlePhoneInput(e, (val) => setFormData({ ...formData, phone: val }))}
              className="form-control-custom"
            />
          </div>

          <div className="mb-4">
            <label className="form-label" style={{ fontSize: '0.84rem', fontWeight: 600, color: '#334155' }}>
              Account Access Status
            </label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              className="form-select-custom"
            >
              <option value="active">Active (Authorized)</option>
              <option value="inactive">Inactive (Suspended)</option>
            </select>
          </div>

          <div className="d-flex justify-content-end gap-2 pt-3" style={{ borderTop: '1px solid #E2E8F0' }}>
            <button
              type="button"
              onClick={() => setShowEditModal(false)}
              className="btn-secondary-custom"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary-custom"
            >
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* CREDENTIALS SUCCESS MODAL */}
      <CredentialsSuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        credentials={newCredentials}
      />

      {/* USER PROFILE MODAL */}
      <UserProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        userId={selectedUser?._id}
      />

      {/* RESET PASSWORD MODAL */}
      <AdminResetPasswordModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        user={selectedUser}
        onSuccess={fetchAdmins}
      />

      {/* CONFIRM ACTION DIALOG */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        danger={confirmDialog.danger}
        onConfirm={confirmDialog.onConfirm}
        onClose={() => setConfirmDialog({ isOpen: false, title: '', message: '', onConfirm: null, danger: false })}
      />
    </div>
  );
};

export default SuperAdminAdminManagement;
