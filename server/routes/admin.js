import express from 'express';
import db from '../db.js';
import { verifyAdmin } from '../middleware/auth.js';

const router = express.Router();
router.use(verifyAdmin);

router.get('/reports', async (req, res) => {
  try {
    const allReports = [...db.data.reports].sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at));
    const reports = allReports.slice(0, 100).map((report) => ({
      id: report.id,
      tracking_code: report.tracking_code,
      location: report.location,
      description: report.description,
      evidence_url: report.evidence_url || null,
      status: report.status,
      submitted_at: report.submitted_at,
    }));

    const summary = {
      total_reports: allReports.length,
      pending: allReports.filter((report) => report.status === 'Pending').length,
      under_review: allReports.filter((report) => report.status === 'Under Review').length,
      resolved: allReports.filter((report) => report.status === 'Resolved').length,
      evidence_uploaded: allReports.filter((report) => report.evidence_url).length,
      top_locations: Object.entries(
        allReports.reduce((acc, report) => {
          const location = report.location || 'Unknown';
          acc[location] = (acc[location] || 0) + 1;
          return acc;
        }, {})
      )
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([location, count]) => ({ location, count })),
    };

    res.json({ reports, summary });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load admin reports' });
  }
});

router.patch('/reports/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const validStatuses = ['Pending', 'Under Review', 'Resolved'];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status value.' });
  }

  try {
    const report = db.data.reports.find((item) => item.id === Number(id));
    if (!report) {
      return res.status(404).json({ error: 'Report not found.' });
    }

    const oldStatus = report.status;
    report.status = status;
    report.updated_at = new Date().toISOString();
    db.data.report_status_history.push({
      id: db.data.report_status_history.length > 0 ? Math.max(...db.data.report_status_history.map((item) => item.id)) + 1 : 1,
      report_id: report.id,
      old_status: oldStatus,
      new_status: status,
      changed_by: req.admin.adminId,
      changed_at: new Date().toISOString(),
      reason: req.body.reason || null,
    });
    await db.write();

    res.json({ report });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update report status' });
  }
});

export default router;
