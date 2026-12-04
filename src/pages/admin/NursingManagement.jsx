import { useState, useEffect } from 'react';
import { nursingService, patientService, userService, bedService } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import PageHeader from '../../components/common/PageHeader';
import GlassCard from '../../components/common/GlassCard';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';
import ActionBtn from '../../components/common/ActionButtons';
import { IoAddOutline } from 'react-icons/io5';
import SearchableSelect from '../../components/common/SearchableSelect';
import { useAuth } from '../../context/AuthContext';

const WARD_TYPES = [
  'General Ward', 'ICU', 'HDU', 'CCU', 'NICU', 'Emergency',
  'Semi-Private', 'Private Deluxe', 'Post-Op Recovery', 'Maternity'
];

const NursingManagement = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [patients, setPatients] = useState([]);
  const [nurses, setNurses] = useState([]);
  const [roster, setRoster] = useState([]);
  const [activeAdmissions, setActiveAdmissions] = useState([]);
  const [activeView, setActiveView] = useState('care');
  const [isRosterOpen, setIsRosterOpen] = useState(false);
  const [rosterForm, setRosterForm] = useState({ nurseId: '', shift: 'Morning', dutyDate: new Date().toISOString().slice(0, 10), ward: 'General Ward', handoverNotes: '' });
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [shiftFilter, setShiftFilter] = useState('All');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [form, setForm] = useState({
    patientId: '',
    nurseName: user?.name || '',
    shift: 'Morning',
    wardBed: '',
    careNotes: '',
    careTask: '',
    taskStatus: 'Pending',
    medicationGiven: '',
    handoverNotes: '',
    vitals: { bp: '', temp: '', pulse: '', spo2: '', respiratoryRate: '', weight: '' }
  });

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [nRes, pRes, uRes, rRes, admRes] = await Promise.all([
          nursingService.getNotes({ shift: shiftFilter }),
          patientService.getPatients({ limit: 100 }),
          userService.getUsers({ role: 'nurse', limit: 100 }),
          nursingService.getDutyRoster({ shift: shiftFilter }),
          bedService.getActiveAdmissions()
        ]);
        if (!active) return;
        setNotes(nRes.data?.notes || []);
        setPatients(pRes.data?.patients || []);
        setNurses(uRes.data?.users || []);
        setRoster(rRes.data?.roster || []);
        setActiveAdmissions(admRes.data?.admissions || []);
      } catch {
        if (active) toast.error('Failed to load nursing notes.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadData();
    return () => { active = false; };
  }, [shiftFilter, refreshKey, toast]);

  const refreshData = () => {
    setLoading(true);
    setRefreshKey((key) => key + 1);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.patientId) {
      toast.error('Please select a patient.');
      return;
    }
    if (form.nurseName.trim().length < 2) {
      toast.error('Nurse name must be at least 2 characters.');
      return;
    }
    if (form.careNotes.trim().length < 3) {
      toast.error('Care notes must be at least 3 characters.');
      return;
    }
    try {
      await nursingService.createNote(form);
      toast.success('Nursing note recorded.');
      setIsAddOpen(false);
      setForm({
        patientId: '',
        nurseName: '',
        shift: 'Morning',
        wardBed: '',
        careNotes: '',
        careTask: '',
        taskStatus: 'Pending',
        medicationGiven: '',
        handoverNotes: '',
        vitals: { bp: '', temp: '', pulse: '', spo2: '', respiratoryRate: '', weight: '' }
      });
      refreshData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add note.');
    }
  };

  const handleDelete = async (id) => {
    try {
      await nursingService.deleteNote(id);
      toast.success('Note deleted.');
      refreshData();
    } catch {
      toast.error('Failed to delete note.');
    }
  };

  const handleCreateRoster = async (e) => {
    e.preventDefault();
    if (!rosterForm.nurseId) {
      toast.error('Please select a nurse.');
      return;
    }
    try {
      await nursingService.createDutyRoster(rosterForm);
      toast.success('Duty roster added.');
      setIsRosterOpen(false);
      setRosterForm({ nurseId: '', shift: 'Morning', dutyDate: new Date().toISOString().slice(0, 10), ward: 'General Ward', handoverNotes: '' });
      refreshData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add duty roster.');
    }
  };

  const handleDeleteRoster = async (id) => {
    try {
      await nursingService.deleteDutyRoster(id);
      toast.success('Duty roster deleted.');
      refreshData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete roster.');
    }
  };

  const handleRosterStatus = async (rosterEntry, status) => {
    try {
      await nursingService.updateDutyRoster(rosterEntry._id, { status });
      toast.success(`Roster status updated to ${status}.`);
      refreshData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update roster status.');
    }
  };

  const columns = [
    { header: 'Patient', render: (n) => <strong>{n.patient?.name || 'Patient'}</strong> },
    { header: 'Nurse', render: (n) => <span>{n.nurseName}</span> },
    { header: 'Shift', render: (n) => <span className="badge bg-info text-dark">{n.shift}</span> },
    { header: 'Ward / Bed', render: (n) => <span>{n.wardBed || '—'}</span> },
    { header: 'Vitals', render: (n) => <span>{n.vitals?.bp ? `BP ${n.vitals.bp}` : '—'}{n.vitals?.spo2 ? ` • SpO₂ ${n.vitals.spo2}` : ''}</span> },
    { header: 'Care Task', render: (n) => <span>{n.careTask || '—'}{n.taskStatus ? ` (${n.taskStatus})` : ''}</span> },
    { header: 'Care Notes', render: (n) => <span>{n.careNotes}</span> },
    {
      header: 'Actions',
      align: 'right',
      render: (n) => <ActionBtn variant="delete" label="Delete" size="sm" onClick={() => handleDelete(n._id)} />
    }
  ];

  return (
    <div>
      <PageHeader
        title="Nursing & Ward Care"
        subtitle="Patient care notes, shift duty rosters, and bedside nursing logs"
        actionButton={
          <div className="d-flex gap-2">
            <button onClick={() => setIsRosterOpen(true)} className="btn-secondary-custom d-flex align-items-center gap-1"><IoAddOutline size={18} /> Add Duty Roster</button>
            <button onClick={() => setIsAddOpen(true)} className="btn-primary-custom d-flex align-items-center gap-1"><IoAddOutline size={18} /> Add Nursing Note</button>
          </div>
        }
      />
      <div className="d-flex gap-2 mb-3">
        <button type="button" className={activeView === 'care' ? 'btn-primary-custom' : 'btn-secondary-custom'} onClick={() => setActiveView('care')}>Care Records</button>
        <button type="button" className={activeView === 'roster' ? 'btn-primary-custom' : 'btn-secondary-custom'} onClick={() => setActiveView('roster')}>Duty Roster</button>
      </div>
      <GlassCard>
        <div className="mb-3" style={{ maxWidth: 260 }}>
          <select value={shiftFilter} onChange={(e) => { setLoading(true); setShiftFilter(e.target.value); }} className="form-select-custom">
            <option value="All">Shift: All</option>
            <option value="Morning">Morning</option>
            <option value="Evening">Evening</option>
            <option value="Night">Night</option>
          </select>
        </div>
        {activeView === 'care' ? (
          <DataTable columns={columns} data={notes} loading={loading} emptyMessage="No nursing notes found." />
        ) : (
          <DataTable
            columns={[
              { header: 'Nurse', render: (r) => <strong>{r.nurseName || r.nurse?.name}</strong> },
              { header: 'Date', render: (r) => new Date(r.dutyDate).toLocaleDateString('en-IN') },
              { header: 'Shift', render: (r) => r.shift },
              { header: 'Ward', render: (r) => r.ward || '—' },
              {
                header: 'Status',
                render: (r) => (
                  <select
                    value={r.status}
                    onChange={(event) => handleRosterStatus(r, event.target.value)}
                    className="form-select form-select-sm"
                    disabled={r.status === 'Completed' || r.status === 'Absent' || r.status === 'Leave'}
                    style={{ minWidth: 115 }}
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                    <option value="Leave">Leave</option>
                    <option value="Completed">Completed</option>
                  </select>
                )
              },
              { header: 'Actions', align: 'right', render: (r) => <ActionBtn variant="delete" label="Delete" size="sm" onClick={() => handleDeleteRoster(r._id)} /> }
            ]}
            data={roster}
            loading={loading}
            emptyMessage="No duty roster entries found."
          />
        )}
      </GlassCard>

      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add Nursing Care Note" maxWidth="520px">
        <form onSubmit={handleCreate}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label-custom">Patient *</label>
              <SearchableSelect required value={form.patientId} onChange={(e) => {
                const pid = e.target.value;
                const pat = patients.find((p) => p.user?._id === pid);
                const adm = activeAdmissions.find(
                  (a) =>
                    (a.patient?._id || a.patient) === pid ||
                    (pat?.user?.name && a.patientName?.toLowerCase() === pat.user.name.toLowerCase())
                );
                const autoWardBed = adm
                  ? [adm.bed?.wardType, adm.bed?.roomNumber ? `Room ${adm.bed.roomNumber}` : '', adm.bedNumber || adm.bed?.bedNumber]
                      .filter(Boolean)
                      .join(' - ')
                  : '';
                setForm({ ...form, patientId: pid, wardBed: autoWardBed });
              }}
                placeholder="Select patient"
                options={patients.map((p) => ({ value: p.user?._id, label: p.user?.name })).filter((o) => o.value)}
                getOptionValue={(o) => o.value} getOptionLabel={(o) => o.label} emptyText="No patient found" />
            </div>
            <div className="col-md-6">
              <label className="form-label-custom">Nurse Name *</label>
              <input type="text" required className="form-control-custom" value={form.nurseName} onChange={(e) => setForm({ ...form, nurseName: e.target.value })} />
            </div>
            <div className="col-md-3">
              <label className="form-label-custom">Shift</label>
              <select className="form-select-custom" value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value })}>
                <option value="Morning">Morning</option>
                <option value="Evening">Evening</option>
                <option value="Night">Night</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label-custom">Ward/Bed</label>
              <input type="text" placeholder="ICU-101" className="form-control-custom" value={form.wardBed} onChange={(e) => setForm({ ...form, wardBed: e.target.value })} />
            </div>
            <div className="col-12">
              <label className="form-label-custom">Care Notes *</label>
              <textarea required rows={2} className="form-control-custom" value={form.careNotes} onChange={(e) => setForm({ ...form, careNotes: e.target.value })} />
            </div>
            <div className="col-12"><strong style={{ fontSize: '0.78rem', color: '#334155' }}>Vitals</strong></div>
            {[
              ['bp', 'Blood Pressure'],
              ['temp', 'Temperature'],
              ['pulse', 'Pulse'],
              ['spo2', 'SpO2'],
              ['respiratoryRate', 'Respiratory Rate'],
              ['weight', 'Weight']
            ].map(([key, label]) => (
              <div className="col-md-4" key={key}>
                <label className="form-label-custom">{label}</label>
                <input
                  type="text"
                  className="form-control-custom"
                  value={form.vitals[key]}
                  onChange={(e) => setForm({ ...form, vitals: { ...form.vitals, [key]: e.target.value } })}
                />
              </div>
            ))}
            <div className="col-md-8">
              <label className="form-label-custom">Care Task</label>
              <input type="text" maxLength={300} className="form-control-custom" value={form.careTask} onChange={(e) => setForm({ ...form, careTask: e.target.value })} />
            </div>
            <div className="col-md-4">
              <label className="form-label-custom">Task Status</label>
              <select className="form-select-custom" value={form.taskStatus} onChange={(e) => setForm({ ...form, taskStatus: e.target.value })}>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div className="col-12">
              <label className="form-label-custom">Medication Given</label>
              <input type="text" maxLength={300} className="form-control-custom" value={form.medicationGiven} onChange={(e) => setForm({ ...form, medicationGiven: e.target.value })} />
            </div>
            <div className="col-12">
              <label className="form-label-custom">Shift Handover Notes</label>
              <textarea rows={2} maxLength={1000} className="form-control-custom" value={form.handoverNotes} onChange={(e) => setForm({ ...form, handoverNotes: e.target.value })} />
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" onClick={() => setIsAddOpen(false)} className="btn-secondary-custom">Cancel</button>
            <button type="submit" className="btn-primary-custom">Save Note</button>
          </div>
        </form>
      </Modal>
      <Modal isOpen={isRosterOpen} onClose={() => setIsRosterOpen(false)} title="Add Nursing Duty Roster" maxWidth="520px">
        <form onSubmit={handleCreateRoster}>
          <div className="row g-3">
            <div className="col-12">
              <label className="form-label-custom">Nurse *</label>
              <SearchableSelect
                required
                value={rosterForm.nurseId}
                onChange={(e) => setRosterForm({ ...rosterForm, nurseId: e.target.value })}
                placeholder="Select nurse"
                options={nurses.map((nurse) => ({ value: nurse._id, label: nurse.name }))}
                getOptionValue={(option) => option.value}
                getOptionLabel={(option) => option.label}
                emptyText="No nursing staff found"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label-custom">Duty Date *</label>
              <input type="date" required className="form-control-custom" value={rosterForm.dutyDate} onChange={(e) => setRosterForm({ ...rosterForm, dutyDate: e.target.value })} />
            </div>
            <div className="col-md-6">
              <label className="form-label-custom">Shift *</label>
              <select required className="form-select-custom" value={rosterForm.shift} onChange={(e) => setRosterForm({ ...rosterForm, shift: e.target.value })}>
                <option value="Morning">Morning</option>
                <option value="Evening">Evening</option>
                <option value="Night">Night</option>
              </select>
            </div>
            <div className="col-12">
              <label className="form-label-custom">Ward *</label>
              <select required className="form-select-custom" value={rosterForm.ward} onChange={(e) => setRosterForm({ ...rosterForm, ward: e.target.value })}>
                <option value="">Select ward</option>
                {WARD_TYPES.map((ward) => <option key={ward} value={ward}>{ward}</option>)}
              </select>
              <small className="text-secondary">The ward should match the bed's Ward Type.</small>
            </div>
            <div className="col-12">
              <label className="form-label-custom">Handover Notes</label>
              <textarea rows={2} maxLength={1000} className="form-control-custom" value={rosterForm.handoverNotes} onChange={(e) => setRosterForm({ ...rosterForm, handoverNotes: e.target.value })} />
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2 mt-4">
            <button type="button" onClick={() => setIsRosterOpen(false)} className="btn-secondary-custom">Cancel</button>
            <button type="submit" className="btn-primary-custom">Add Roster</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default NursingManagement;
