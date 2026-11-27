import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import GlassCard from '../../components/common/GlassCard';
import {
  MdShield,
  MdPeople,
  MdCheckCircle,
  MdCancel,
  MdArrowForward,
  MdAdd,
  MdPerson
} from 'react-icons/md';

const SuperAdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [adminStats, setAdminStats] = useState({
    totalAdmins: 0,
    activeAdmins: 0,
    inactiveAdmins: 0,
    recentAdmins: []
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await userService.getUsers({ role: 'admin', limit: 5 });
      const users = res.data.users || [];
      const total = res.data.total || 0;

      const activeCount = users.filter((u) => u.status === 'active').length;
      const inactiveCount = users.filter((u) => u.status === 'inactive').length;

      setAdminStats({
        totalAdmins: total,
        activeAdmins: activeCount,
        inactiveAdmins: inactiveCount,
        recentAdmins: users
      });
    } catch (err) {
      console.error('Failed to load SuperAdmin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Super Admin Control Center"
        subtitle={`Welcome back, ${user?.name || 'Super Administrator'}. Oversee administrators and manage system governance.`}
        actionButton={
          <div className="d-flex gap-2">
            <button
              onClick={() => navigate('/superadmin/admins')}
              className="btn-primary-custom"
            >
              <MdAdd size={18} /> Provision Admin
            </button>
            <button
              onClick={() => navigate('/superadmin/profile')}
              className="btn-secondary-custom"
            >
              <MdPerson size={18} /> My Profile
            </button>
          </div>
        }
      />

      {/* Top Banner Card */}
      <div
        className="mb-4 p-4 p-md-5 rounded-4 text-white"
        style={{
          background: 'linear-gradient(135deg, #0D9488 0%, #10B981 100%)',
          boxShadow: '0 4px 18px rgba(13, 148, 136, 0.25)'
        }}
      >
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3">
          <div>
            <div
              className="badge mb-2"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(4px)',
                color: '#fff',
                fontSize: '0.78rem',
                padding: '0.35rem 0.75rem'
              }}
            >
              <MdShield size={14} className="me-1" /> Root Super Administrator Authority
            </div>
            <h3 style={{ fontWeight: 800, margin: '0.25rem 0 0.5rem 0' }}>
              Hospital Administration Governance
            </h3>
            <p style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '0.88rem', margin: 0, maxWidth: 650, lineHeight: 1.5 }}>
              Manage and provision Hospital Administrators, monitor status authorizations, review governance audits, and maintain your executive credentials.
            </p>
          </div>

          <button
            onClick={() => navigate('/superadmin/admins')}
            style={{
              backgroundColor: '#FFFFFF',
              color: '#065F46',
              fontWeight: 700,
              fontSize: '0.85rem',
              border: 'none',
              borderRadius: '10px',
              padding: '0.65rem 1.25rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}
          >
            <MdPeople size={18} /> View All Admins
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <GlassCard>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.04em' }}>
                  Total Administrators
                </div>
                <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#0F172A', margin: '0.2rem 0' }}>
                  {loading ? '...' : adminStats.totalAdmins}
                </h2>
                <span style={{ fontSize: '0.78rem', color: '#0D9488', fontWeight: 600 }}>
                  Registered Hospital Admins
                </span>
              </div>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 12,
                  backgroundColor: '#ECFDF5',
                  color: '#0D9488',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <MdPeople size={28} />
              </div>
            </div>
          </GlassCard>
        </div>

        <div className="col-12 col-md-4">
          <GlassCard>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.04em' }}>
                  Active & Authorized
                </div>
                <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#10B981', margin: '0.2rem 0' }}>
                  {loading ? '...' : adminStats.activeAdmins}
                </h2>
                <span style={{ fontSize: '0.78rem', color: '#16A34A', fontWeight: 600 }}>
                  Operational Access Granted
                </span>
              </div>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 12,
                  backgroundColor: '#DCFCE7',
                  color: '#16A34A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <MdCheckCircle size={28} />
              </div>
            </div>
          </GlassCard>
        </div>

        <div className="col-12 col-md-4">
          <GlassCard>
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 600, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.04em' }}>
                  Suspended Accounts
                </div>
                <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#E11D48', margin: '0.2rem 0' }}>
                  {loading ? '...' : adminStats.inactiveAdmins}
                </h2>
                <span style={{ fontSize: '0.78rem', color: '#E11D48', fontWeight: 600 }}>
                  Access Revoked
                </span>
              </div>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 12,
                  backgroundColor: '#FFE4E6',
                  color: '#E11D48',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <MdCancel size={28} />
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Recent Administrators Table Preview */}
      <GlassCard>
        <div className="d-flex align-items-center justify-content-between pb-3 mb-3" style={{ borderBottom: '1px solid #E2E8F0' }}>
          <div>
            <h6 style={{ fontWeight: 800, color: '#0F172A', margin: 0, fontSize: '0.96rem' }}>
              Hospital Administrators Roster
            </h6>
            <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
              Recently registered administrative personnel
            </div>
          </div>
          <button
            onClick={() => navigate('/superadmin/admins')}
            style={{
              background: 'none',
              border: 'none',
              color: '#0D9488',
              fontWeight: 700,
              fontSize: '0.82rem',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              cursor: 'pointer'
            }}
          >
            Manage All <MdArrowForward size={14} />
          </button>
        </div>

        {loading ? (
          <div className="py-5 text-center text-secondary" style={{ fontSize: '0.85rem' }}>
            Loading administrators...
          </div>
        ) : adminStats.recentAdmins.length === 0 ? (
          <div className="py-5 text-center text-secondary" style={{ fontSize: '0.88rem' }}>
            No administrators created yet. Click "Provision Admin" to get started.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0" style={{ fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ color: '#64748B', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ background: 'transparent' }}>Administrator</th>
                  <th style={{ background: 'transparent' }}>Email</th>
                  <th style={{ background: 'transparent' }}>Phone</th>
                  <th style={{ background: 'transparent' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {adminStats.recentAdmins.map((adm) => (
                  <tr key={adm._id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: '50%',
                            backgroundColor: '#ECFDF5',
                            color: '#065F46',
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.85rem',
                            border: '1.5px solid #A7F3D0'
                          }}
                        >
                          {adm.name?.charAt(0) || 'A'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: '#0F172A' }}>{adm.name}</div>
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              padding: '0.15rem 0.45rem',
                              borderRadius: '4px',
                              backgroundColor: '#EFF6FF',
                              color: '#1D4ED8'
                            }}
                          >
                            Admin
                          </span>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: '#475569' }}>{adm.email}</td>
                    <td style={{ color: '#475569' }}>{adm.phone || '—'}</td>
                    <td>
                      <span
                        style={{
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          padding: '0.22rem 0.6rem',
                          borderRadius: '999px',
                          backgroundColor: adm.status === 'active' ? '#DCFCE7' : '#FFE4E6',
                          color: adm.status === 'active' ? '#16A34A' : '#E11D48',
                          border: `1px solid ${adm.status === 'active' ? '#BBF7D0' : '#FECDD3'}`
                        }}
                      >
                        ● {adm.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>
    </div>
  );
};

export default SuperAdminDashboard;
