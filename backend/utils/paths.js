const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const storage = process.env.RAESYA_STORAGE ? path.resolve(process.env.RAESYA_STORAGE) : path.join(root, 'storage');

module.exports = {
  root,
  storage,
  sessions: path.join(storage, 'sessions'),
  uploads: path.join(storage, 'uploads'),
  uploadsTmp: path.join(storage, 'uploads', '.tmp'),
  logs: path.join(storage, 'logs'),
  pending: path.join(storage, 'restore-pending'),
  dbFile: path.join(storage, 'raesyacode.db'),
  dist: path.join(root, 'frontend', 'dist'),
};
