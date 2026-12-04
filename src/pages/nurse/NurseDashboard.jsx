import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { nursingService } from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import GlassCard from '../../components/common/GlassCard';
import StatCard from '../../components/common/StatCard';
import { useToast } from '../../context/ToastContext';
import { IoDocumentTextOutline, IoCalendarOutline, IoPulseOutline } from 'react-icons/io5';

const getLocalDate = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const NurseDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [careNotes, setCareNotes] = useState([]);
  const [roster, setRoster] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [notesRes, rosterRes, assignmentsRes] = await Promise.all([
          nursingService.getNotes({ limit: 100 }),
          nursingService.getDutyRoster({ dutyDate: getLocalDate() }),
          nursingService.getMyAssignments({ dutyDate: getLocalDate() })
        ]);
        setCareNotes(notesRes.data?.notes || []);
        setRoster(rosterRes.data?.roster || []);
        setAssignments(assignmentsRes.data?.assignments || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not load your nursing assignments.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [toast]);

  const pendingTasks = careNotes.filter((note) => note.taskStatus !== 'Completed').length;

  return (
    <div>
      <PageHeader
        title={`Good day, ${user?.name || 'Nurse'}`}
        subtitle="Your nursing assignments, care records and duty schedule"
      />
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <StatCard title="Care Records" value={loading ? '...' : careNotes.length} subtitle="Recorded nursing entries" icon={IoDocumentTextOutline} />
        </div>
        <div className="col-12 col-md-4">
          <StatCard title="Open Care Tasks" value={loading ? '...' : pendingTasks} subtitle="Pending or in progress" icon={IoPulseOutline} />
        </div>
        <div className="col-12 col-md-4">
          <StatCard title="Today's Duties" value={loading ? '...' : roster.length} subtitle="Assigned shifts" icon={IoCalendarOutline} />
        </div>
      </div>

      <GlassCard className="mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h5 style={{ fontWeight: 800, marginBottom: 4 }}>My Ward & Patients</h5>
            <p className="text-secondary mb-0">Patients currently admitted to your assigned ward and shift.</p>
          </div>
          <Link to="/nurse/roster" className="btn-secondary-custom">View Duty Roster</Link>
        </div>
        {loading ? <p className="text-secondary mb-0">Loading today's assignments...</p> : assignments.length === 0 ? (
          <p className="text-secondary mb-0">No ward/shift assigned today. Please ask your admin to add your duty roster.</p>
        ) : assignments.map((entry) => (
          <div key={entry._id} className="mb-3">
            <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
              <strong>{entry.ward || 'Ward not specified'}</strong>
              <span className="badge bg-primary">{entry.shift} Shift</span>
              <span className="text-secondary small">{entry.patients?.length || 0} admitted patient(s)</span>
            </div>
            {entry.patients?.length ? (
              <div className="row g-2">
                {entry.patients.map((bed) => (
                  <div className="col-12 col-md-6 col-xl-4" key={`${entry._id}-${bed._id}`}>
                    <div className="border rounded-3 p-3 h-100">
                      <strong>{bed.currentPatient?.name || bed.patientName || 'Patient'}</strong>
                      <div className="small text-secondary mt-1">
                        {bed.wardType} · Room {bed.roomNumber || '—'} · Bed {bed.bedNumber}
                      </div>
                      <div className="small mt-1">Doctor: {bed.attendingDoctor?.name || bed.doctorName || 'Not assigned'}</div>
                      {bed.admissionReason && <div className="small text-secondary mt-1">Reason: {bed.admissionReason}</div>}
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-secondary small mb-0">No active admitted patients in this ward right now.</p>}
          </div>
        ))}
      </GlassCard>

      <div className="row g-3">
        <div className="col-12 col-md-6">
          <GlassCard>
            <h5 style={{ fontWeight: 800 }}>Care Documentation</h5>
            <p className="text-secondary mb-3">Record vitals, care notes, medication and shift handover.</p>
            <Link to="/nurse/care" className="btn-primary-custom">Open Care Records</Link>
          </GlassCard>
        </div>
        <div className="col-12 col-md-6">
          <GlassCard>
            <h5 style={{ fontWeight: 800 }}>Duty Schedule</h5>
            <p className="text-secondary mb-3">View your shift assignments and scheduled handover.</p>
            <Link to="/nurse/roster" className="btn-secondary-custom">View Duty Roster</Link>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

export default NurseDashboard;
