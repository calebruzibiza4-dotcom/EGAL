import { useEffect, useState } from 'react';
import { fetchReports } from '../api';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

const isVideoFile = (url) => {
  if (!url) return false;
  const videoExtensions = ['mp4', 'webm', 'mov', 'avi', 'mkv', 'flv', 'wmv', 'm4v'];
  const ext = url.split('.').pop().toLowerCase();
  return videoExtensions.includes(ext);
};

function ReportsList() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadReports() {
      try {
        const data = await fetchReports();
        setReports(data.reports || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadReports();
  }, []);

  return (
    <section className="page-list">
      <div className="page-card">
        <h2>Reported Cases</h2>
        <p>Review recent reports and the case summary feed.</p>

        {loading && <p>Loading cases...</p>}
        {error && <p className="alert error">{error}</p>}
        {!loading && !error && (
          <div className="case-grid">
            {reports.length === 0 ? (
              <p>No cases are available right now.</p>
            ) : (
              reports.map((report) => (
                <article key={report.id} className="case-card">
                  <div className="case-meta">
                    <span>{report.location}</span>
                    <strong>{report.status}</strong>
                  </div>
                  <p>{report.description.slice(0, 160)}{report.description.length > 160 ? '…' : ''}</p>
                  <div className="case-footer">
                    <small>Tracking: {report.tracking_code}</small>
                    <small>Location: {report.location}</small>
                    <small>Submitted: {new Date(report.submitted_at).toLocaleDateString()}</small>
                    {report.evidence_url && (
                      <small>
                        <a href={`${API_BASE}${report.evidence_url}`} target="_blank" rel="noreferrer">
                          {isVideoFile(report.evidence_url) ? '▶️ View video' : '🖼️ View image'}
                        </a>
                      </small>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default ReportsList;
