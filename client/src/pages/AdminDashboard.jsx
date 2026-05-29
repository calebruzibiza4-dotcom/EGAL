import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { fetchAdminReports, updateAdminReportStatus } from '../api';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';
const statuses = ['Pending', 'Under Review', 'Resolved'];

const isVideoFile = (url) => {
  if (!url) return false;
  const videoExtensions = ['mp4', 'webm', 'mov', 'avi', 'mkv', 'flv', 'wmv', 'm4v'];
  const ext = url.split('.').pop().toLowerCase();
  return videoExtensions.includes(ext);
};

function AdminDashboard() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);
  const [savingReport, setSavingReport] = useState(null);

  useEffect(() => {
    async function loadReports() {
      try {
        const data = await fetchAdminReports();
        setReports(data.reports || []);
        setSummary(data.summary || null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadReports();
  }, []);

  const handleStatusChange = async (reportId, status) => {
    setSavingReport(reportId);
    setActionMessage(null);

    try {
      const data = await updateAdminReportStatus(reportId, status);
      setReports((prev) => prev.map((report) => (report.id === reportId ? data.report : report)));
      setActionMessage({ type: 'success', text: `Report updated to ${status}.` });
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message });
    } finally {
      setSavingReport(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  return (
    <section className="page-dashboard">
      <div className="page-card">
        <div className="dashboard-header">
          <div>
            <h2>Admin Dashboard</h2>
            <p>Review recent submissions and manage case status.</p>
          </div>
          <div className="dashboard-actions">
            <Link className="btn secondary" to="/admin/analytics">
              📊 View Analytics
            </Link>
            <button className="btn secondary" type="button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        {loading && <p>Loading reports…</p>}
        {error && <div className="alert error">{error}</div>}
        {actionMessage && <div className={`alert ${actionMessage.type}`}>{actionMessage.text}</div>}

        {!loading && !error && summary && (
          <div className="admin-summary">
            <div className="summary-card">
              <strong>{summary.total_reports}</strong>
              <span>Total reports</span>
            </div>
            <div className="summary-card">
              <strong>{summary.pending}</strong>
              <span>Pending</span>
            </div>
            <div className="summary-card">
              <strong>{summary.under_review}</strong>
              <span>Under review</span>
            </div>
            <div className="summary-card">
              <strong>{summary.resolved}</strong>
              <span>Resolved</span>
            </div>
            <div className="summary-card">
              <strong>{summary.evidence_uploaded}</strong>
              <span>Evidence uploaded</span>
            </div>
            {summary.top_locations.length > 0 && (
              <div className="summary-card summary-locations">
                <strong>Top locations</strong>
                <ul>
                  {summary.top_locations.map((item) => (
                    <li key={item.location}>{item.location} ({item.count})</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {!loading && !error && (
          <div className="admin-table">
            <div className="admin-row admin-header">
              <span>Tracking</span>
              <span>Location</span>
              <span>Evidence</span>
              <span>Status</span>
              <span>Submitted</span>
              <span>Action</span>
            </div>
            {reports.map((report) => (
              <div key={report.id} className="admin-row">
                <span>{report.tracking_code}</span>
                <span>{report.location}</span>
                <span>
                  {report.evidence_url ? (
                    <a href={`${API_BASE}${report.evidence_url}`} target="_blank" rel="noreferrer">
                      {isVideoFile(report.evidence_url) ? '▶️ Video' : '🖼️ Image'}
                    </a>
                  ) : (
                    '—'
                  )}
                </span>
                <span>{report.status}</span>
                <span>{new Date(report.submitted_at).toLocaleString()}</span>
                <span>
                  <select
                    value={report.status}
                    disabled={savingReport === report.id}
                    onChange={(e) => handleStatusChange(report.id, e.target.value)}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default AdminDashboard;
