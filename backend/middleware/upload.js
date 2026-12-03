const fs = require('fs');
const multer = require('multer');
const paths = require('../utils/paths');

fs.mkdirSync(paths.uploadsTmp, { recursive: true });

const zipOnly = (req, file, cb) => {
  if (!/\.zip$/i.test(file.originalname || '')) return cb(new Error('Hanya file .zip yang diterima.'));
  cb(null, true);
};

const make = (maxMb) => multer({ dest: paths.uploadsTmp, limits: { fileSize: maxMb * 1024 * 1024, files: 1, fields: 10 }, fileFilter: zipOnly }).single('file');

module.exports = { projectZip: make(100), backupZip: make(300) };
