import { useRef, useState } from 'react';
import { submitReport } from '../api';

function ReportForm() {
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({ name: '', location: '', description: '', anonymous: true, evidence: null });
  const [feedback, setFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value, type, checked, files } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'evidence' ? files[0] || null : type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);
    try {
      const result = await submitReport(form);
      setFeedback({ type: 'success', message: `Report submitted. Tracking code: ${result.tracking_code}` });
      setForm({ name: '', location: '', description: '', anonymous: true, evidence: null });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      setFeedback({ type: 'error', message: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-form">
      <div className="page-card">
        <h2>Submit an Incident Report</h2>
        <p>Share what happened and your report will be handled confidentially.</p>

        <form onSubmit={handleSubmit} className="report-form">
          <label>
            Your Name (optional)
            <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Anonymous if left blank" />
          </label>

          <label>
            Your Location (city / region)
            <input type="text" name="location" value={form.location} onChange={handleChange} placeholder="City, Region or GPS" required />
          </label>

          <label>
            Attachment (optional - Image or Video)
            <input
              ref={fileInputRef}
              type="file"
              name="evidence"
              accept="image/*,video/*"
              onChange={handleChange}
            />
            <small style={{ color: '#6b7280', marginTop: '0.5rem', display: 'block' }}>
              Supported: JPG, PNG, GIF, WebP, MP4, WebM, MOV, AVI, MKV (max 100MB)
            </small>
          </label>

          <label>
            Report Description
            <textarea name="description" value={form.description} onChange={handleChange} rows="7" required />
          </label>

          <label className="checkbox-field">
            <input type="checkbox" name="anonymous" checked={form.anonymous} onChange={handleChange} />
            Submit anonymously
          </label>

          <button className="btn primary" type="submit" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Send Report'}
          </button>
        </form>

        {feedback && <div className={`alert ${feedback.type}`}>{feedback.message}</div>}
      </div>
    </section>
  );
}

export default ReportForm;
