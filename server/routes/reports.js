import express from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import db from '../db.js';
import { validateReportPayload } from '../utils/validators.js';

const router = express.Router();
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedImageExt = ['jpeg', 'jpg', 'png', 'gif', 'webp'];
    const allowedVideoExt = ['mp4', 'webm', 'mov', 'avi', 'mkv', 'flv', 'wmv', 'm4v', '3gp', '3g2'];
    const allowedImageMime = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const allowedVideoMime = [
      'video/mp4',
      'video/webm',
      'video/quicktime',
      'video/x-msvideo',
      'video/x-matroska',
      'video/x-flv',
      'video/x-ms-wmv',
      'video/3gpp',
      'video/3gpp2',
    ];

    const ext = path.extname(file.originalname).toLowerCase().replace('.', '');
    const mimeType = file.mimetype.toLowerCase();

    const isImage = allowedImageExt.includes(ext) && mimeType.startsWith('image/');
    const isVideo = allowedVideoExt.includes(ext) && mimeType.startsWith('video/');
    const isKnownImage = allowedImageMime.includes(mimeType);
    const isKnownVideo = allowedVideoMime.includes(mimeType);

    if (isImage || isVideo || isKnownImage || isKnownVideo) {
      cb(null, true);
    } else {
      cb(new Error('Only image and video files are allowed.'));
    }
  },
  limits: {
    fileSize: 100 * 1024 * 1024,
  },
});

router.post(
  '/',
  (req, res, next) => {
    upload.single('evidence')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      next();
    });
  },
  async (req, res) => {
    console.log('REPORT BODY', req.body, 'FILE', req.file ? req.file.filename : null, 'CTYPE', req.headers['content-type']);
    const payload = {
      ...req.body,
      anonymous: req.body.anonymous === 'true' || req.body.anonymous === true,
    };
    const error = validateReportPayload(payload);
    if (error) {
      return res.status(400).json({ error });
    }

    try {
      const trackingCode = payload.tracking_code || generateTrackingCode();
      const reportId = db.data.reports.length > 0 ? Math.max(...db.data.reports.map((r) => r.id)) + 1 : 1;
      const report = {
        id: reportId,
        tracking_code: trackingCode,
        reporter_name: payload.name || null,
        location: payload.location,
        description: payload.description,
        evidence_url: req.file ? `/uploads/${req.file.filename}` : null,
        status: 'Pending',
        is_anonymous: payload.anonymous === 'true' || payload.anonymous === true ? 1 : 0,
        submitted_ip: req.ip,
        submitted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      db.data.reports.push(report);
      await db.write();

      res.status(201).json({ success: true, report, tracking_code: trackingCode });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to submit report' });
    }
  }
);

router.get('/', async (req, res) => {
  try {
    const reports = [...db.data.reports]
      .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at))
      .slice(0, 100)
      .map((report) => ({
        id: report.id,
        tracking_code: report.tracking_code,
        location: report.location,
        description: report.description,
        evidence_url: report.evidence_url || null,
        status: report.status,
        submitted_at: report.submitted_at,
      }));
    res.json({ reports });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load reports' });
  }
});

function generateTrackingCode() {
  return [...Array(12)]
    .map(() => Math.floor(Math.random() * 36).toString(36).toUpperCase())
    .join('');
}

export default router;
