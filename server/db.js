import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const dataPath = path.join(process.cwd(), 'server_data.json');

function readData() {
  try {
    if (!fs.existsSync(dataPath)) {
      const init = {
        admins: [],
        reports: [],
        resources: [],
        report_notes: [],
        report_attachments: [],
        report_status_history: [],
      };
      fs.writeFileSync(dataPath, JSON.stringify(init, null, 2));
    }
    const raw = fs.readFileSync(dataPath, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    console.error('readData error', e);
    return {
      admins: [],
      reports: [],
      resources: [],
      report_notes: [],
      report_attachments: [],
      report_status_history: [],
    };
  }
}

function writeData(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

const data = readData();

if (!data.admins.find((a) => a.username === 'admin')) {
  const hash = bcrypt.hashSync('Admin@123', 10);
  data.admins.push({
    id: 1,
    username: 'admin',
    password_hash: hash,
    email: 'admin@equalsupport.local',
    active: 1,
    created_at: new Date().toISOString(),
  });
  writeData(data);
}

const db = {
  data,
  async write() {
    writeData(data);
  },
};

export default db;
