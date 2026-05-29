import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { fetchAdminReports } from '../api';
import '../styles/analytics.css';

const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];
const STATUS_COLORS = {
  Pending: '#f59e0b',
  'Under Review': '#3b82f6',
  Resolved: '#10b981',
};

function Analytics() {
  const [summary, setSummary] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await fetchAdminReports();
        setSummary(data.summary || null);
        setReports(data.reports || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <p className="analytics-loading">Loading analytics...</p>;
  if (error) return <p className="analytics-error">Error: {error}</p>;
  if (!summary) return <p>No data available</p>;

  // Status Distribution Data
  const statusData = [
    { name: 'Pending', value: summary.pending },
    { name: 'Under Review', value: summary.under_review },
    { name: 'Resolved', value: summary.resolved },
  ];

  // Evidence Distribution
  const evidenceData = [
    {
      name: 'Evidence Uploaded',
      value: summary.evidence_uploaded,
      fill: '#10b981',
    },
    {
      name: 'No Evidence',
      value: summary.total_reports - summary.evidence_uploaded,
      fill: '#e5e7eb',
    },
  ];

  // Top Locations Data
  const locationsData = summary.top_locations.map((item) => ({
    location: item.location.length > 20 ? item.location.substring(0, 17) + '...' : item.location,
    count: item.count,
  }));

  return (
    <section className="page-analytics">
      <div className="analytics-container">
        <div className="analytics-header">
          <h1>Analytics Dashboard</h1>
          <p>Overview of reports, submissions, and case distribution</p>
        </div>

        {/* Key Metrics Cards */}
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-value">{summary.total_reports}</div>
            <div className="metric-label">Total Reports</div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{summary.pending}</div>
            <div className="metric-label">Pending</div>
            <div className="metric-bar" style={{ width: `${(summary.pending / summary.total_reports) * 100}%`, backgroundColor: STATUS_COLORS.Pending }}></div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{summary.under_review}</div>
            <div className="metric-label">Under Review</div>
            <div className="metric-bar" style={{ width: `${(summary.under_review / summary.total_reports) * 100}%`, backgroundColor: STATUS_COLORS['Under Review'] }}></div>
          </div>
          <div className="metric-card">
            <div className="metric-value">{summary.resolved}</div>
            <div className="metric-label">Resolved</div>
            <div className="metric-bar" style={{ width: `${(summary.resolved / summary.total_reports) * 100}%`, backgroundColor: STATUS_COLORS.Resolved }}></div>
          </div>
          <div className="metric-card">
            <div className="metric-value">
              {summary.total_reports > 0 ? Math.round((summary.evidence_uploaded / summary.total_reports) * 100) : 0}%
            </div>
            <div className="metric-label">Evidence Rate</div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="charts-section">
          {/* Status Distribution Pie Chart */}
          <div className="chart-container">
            <h2>Case Status Distribution</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={STATUS_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Evidence Upload Distribution */}
          <div className="chart-container">
            <h2>Evidence Upload Status</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={evidenceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {evidenceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Locations Bar Chart */}
        {locationsData.length > 0 && (
          <div className="chart-container full-width">
            <h2>Top Reported Locations</h2>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart
                data={locationsData}
                margin={{ top: 20, right: 30, left: 20, bottom: 100 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="location"
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  tick={{ fontSize: 12 }}
                />
                <YAxis />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Summary Stats */}
        <div className="summary-section">
          <h2>Quick Summary</h2>
          <div className="summary-content">
            <div className="summary-item">
              <span className="summary-label">Total Cases Submitted:</span>
              <span className="summary-value">{summary.total_reports}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Cases with Evidence:</span>
              <span className="summary-value">
                {summary.evidence_uploaded} ({Math.round((summary.evidence_uploaded / summary.total_reports) * 100)}%)
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Cases Resolved:</span>
              <span className="summary-value">
                {summary.resolved} ({Math.round((summary.resolved / summary.total_reports) * 100)}%)
              </span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Pending Action:</span>
              <span className="summary-value">
                {summary.pending} ({Math.round((summary.pending / summary.total_reports) * 100)}%)
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Analytics;
