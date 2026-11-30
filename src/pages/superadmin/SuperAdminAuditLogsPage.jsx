import React, { useState, useEffect } from 'react';
import { reportService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import GlassCard from '../../components/common/GlassCard';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  MdHistory,
  MdFilterList,
  MdSearch,
  MdDownload,
  MdRefresh,
  MdPerson,
  MdSecurity
} from 'react-icons/md';
import {
  IoTimeOutline,
  IoShieldCheckmarkOutline,
  IoKeyOutline,
  IoAlertCircleOutline
} from 'react-icons/io5';

const SuperAdminAuditLogsPage = () => {
  const { toast } = useToast();
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(15);
  const [actionFilter, setActionFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, [page, actionFilter, roleFilter]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await reportService.getAuditLogs({
        page,
        limit,
        action: actionFilter,
        role: roleFilter
      });
      setLogs(res.data.logs || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      toast.error('Failed to retrieve system audit logs');
    } finally {
      setLoading(false);
    }
  };

  const formatDetails = (details) => {
    if (!details) return '—';
    if (typeof details === 'string') return details;
    try {
      return JSON.stringify(details);
    } catch {
      return String(details);
    }
  };

  const handleExportCSV = () => {
    if (logs.length === 0) return toast.warning('No audit logs to export.');

    const headers = ['Timestamp', 'Actor Name', 'Actor Email', 'Role', 'Action', 'Target Entity', 'Details', 'IP Address'];
    const rows = logs.map((log) => [
      `"${new Date(log.createdAt).toLocaleString('en-IN')}"`,
      `"${log.performedBy?.name || 'System'}"`,
      `"${log.performedBy?.email || 'N/A'}"`,
      `"${log.role || log.performedBy?.role || 'N/A'}"`,
      `"${log.action || 'N/A'}"`,
      `"${log.targetEntity || log.entity || 'N/A'}"`,
      `"${formatDetails(log.details).replace(/"/g, '""')}"`,
      `"${log.ipAddress || '127.0.0.1'}"`
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Audit_Trail_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Audit trail exported successfully.');
  };

  const filteredLogs = logs.filter((log) => {
    if (!search) return true;
    const term = search.toLowerCase();
    const detailsStr = formatDetails(log.details).toLowerCase();
    return (
      log.action?.toLowerCase().includes(term) ||
      log.performedBy?.name?.toLowerCase().includes(term) ||
      log.performedBy?.email?.toLowerCase().includes(term) ||
      detailsStr.includes(term)
    );
  });

  const columns = [
    {
      header: 'Timestamp',
      render: (row) => (
        <div style={{ whiteSpace: 'nowrap' }}>
          <div style={{ fontWeight: 600, color: '#1E293B', fontSize: '0.84rem' }}>
            {new Date(row.createdAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            })}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
            {new Date(row.createdAt).toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            })}
          </div>
        </div>
      )
    },
    {
      header: 'Actor / User',
      render: (row) => (
        <div className="d-flex align-items-center gap-2" style={{ whiteSpace: 'nowrap' }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              backgroundColor: '#F1F5F9',
              color: '#0F172A',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.82rem'
            }}
          >
            {row.performedBy?.name ? row.performedBy.name.charAt(0).toUpperCase() : 'S'}
          </div>
          <div>
            <div style={{ fontWeight: 600, color: '#0F172A', fontSize: '0.84rem' }}>
              {row.performedBy?.name || 'System Auto'}
            </div>
            <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
              {row.performedBy?.email || 'system@core'}
            </div>
          </div>
        </div>
      )
    },
    {
      header: 'Role',
      render: (row) => (
        <span
          className="badge"
          style={{
            backgroundColor:
              row.role === 'superadmin'
                ? '#F3E8FF'
                : row.role === 'admin'
                ? '#E0F2FE'
                : row.role === 'doctor'
                ? '#DCFCE7'
                : '#F1F5F9',
            color:
              row.role === 'superadmin'
                ? '#6B21A8'
                : row.role === 'admin'
                ? '#0369A1'
                : row.role === 'doctor'
                ? '#15803D'
                : '#475569',
            fontWeight: 700,
            fontSize: '0.74rem',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap'
          }}
        >
          {row.role || row.performedBy?.role || 'SYSTEM'}
        </span>
      )
    },
    {
      header: 'Action Taken',
      render: (row) => (
        <span
          className="badge"
          style={{
            backgroundColor:
              row.action?.includes('BLOCK') || row.action?.includes('DELETE')
                ? '#FFE4E6'
                : row.action?.includes('CREATE')
                ? '#ECFDF5'
                : '#F1F5F9',
            color:
              row.action?.includes('BLOCK') || row.action?.includes('DELETE')
                ? '#BE123C'
                : row.action?.includes('CREATE')
                ? '#047857'
                : '#334155',
            fontWeight: 700,
            fontSize: '0.74rem',
            whiteSpace: 'nowrap'
          }}
        >
          {row.action || 'EVENT'}
        </span>
      )
    },
    {
      header: 'Activity Details',
      render: (row) => {
        const text = formatDetails(row.details);
        return (
          <span
            style={{
              fontSize: '0.82rem',
              color: '#334155',
              fontWeight: 500,
              whiteSpace: 'nowrap',
              maxWidth: '380px',
              display: 'inline-block',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
            title={text}
          >
            {text}
          </span>
        );
      }
    },
    {
      header: 'Target Entity',
      render: (row) => (
        <span style={{ fontSize: '0.8rem', color: '#64748B', fontWeight: 600, whiteSpace: 'nowrap' }}>
          {row.targetEntity || row.entity || 'System'}
        </span>
      )
    }
  ];

  return (
    <div>
      <PageHeader
        title="System Security & Audit Trail"
        subtitle="Immutable forensic audit log of all administrative actions, quota adjustments, access elevations, and user state transitions."
        actionButton={
          <div className="d-flex align-items-center gap-2">
            <button
              onClick={fetchLogs}
              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
              style={{ fontWeight: 600, padding: '0.45rem 0.8rem', borderRadius: '8px' }}
            >
              <MdRefresh size={16} /> Refresh
            </button>
            <button
              onClick={handleExportCSV}
              className="btn-primary-custom d-flex align-items-center gap-1.5"
              style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}
            >
              <MdDownload size={16} /> Export Audit Log
            </button>
          </div>
        }
      />

      <GlassCard className="p-4 mb-4">
        {/* Filter Controls Bar */}
        <div className="row g-3 align-items-center mb-3">
          <div className="col-12 col-md-4">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <MdSearch size={18} className="text-muted" />
              </span>
              <input
                type="text"
                className="form-control border-start-0 ps-0"
                placeholder="Search audit trail by actor, action, details..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <div className="col-12 col-sm-6 col-md-3">
            <select
              className="form-select"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Roles</option>
              <option value="superadmin">Super Admin Only</option>
              <option value="admin">Hospital Admin Only</option>
              <option value="doctor">Doctors Only</option>
            </select>
          </div>
          <div className="col-12 col-sm-6 col-md-3">
            <select
              className="form-select"
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Action Categories</option>
              <option value="USER_BLOCK">Admin Block/Suspension</option>
              <option value="USER_UNBLOCK">Admin Unblock</option>
              <option value="USER_CREATE">User Provisioned</option>
              <option value="USER_UPDATE">User Quota/Role Updated</option>
              <option value="USER_DELETE">User Deleted</option>
            </select>
          </div>
          <div className="col-12 col-md-2 text-md-end text-muted" style={{ fontSize: '0.82rem' }}>
            Total Events: <strong className="text-dark">{total}</strong>
          </div>
        </div>

        {/* Data Table */}
        <DataTable
          columns={columns}
          data={filteredLogs}
          loading={loading}
          total={total}
          page={page}
          limit={limit}
          onPageChange={(p) => setPage(p)}
          emptyMessage="No audit logs match your search and filter criteria."
        />
      </GlassCard>
    </div>
  );
};

export default SuperAdminAuditLogsPage;
