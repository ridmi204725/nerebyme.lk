import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import os from 'os';
import { verifyToken } from '../middleware/authMiddleware.js';
import { dbReady, saveFileToDb } from '../utils/mediaStore.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const IMAGE_TYPES = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif', 'image/avif': '.avif'
};
const VIDEO_TYPES = {
  'video/mp4': '.mp4', 'video/webm': '.webm', 'video/quicktime': '.mov'
};

// files first land in the OS temp folder, then they are moved into the database (GridFS)
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, os.tmpdir()),
  filename: (_req, file, cb) => {
    const ext = IMAGE_TYPES[file.mimetype] || VIDEO_TYPES[file.mimetype] || '';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: Number(process.env.MAX_UPLOAD_MB || 60) * 1024 * 1024, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (IMAGE_TYPES[file.mimetype] || VIDEO_TYPES[file.mimetype]) return cb(null, true);
    cb(new Error('Only JPG, PNG, WEBP, GIF, AVIF images and MP4, WEBM, MOV videos are allowed.'));
  }
});

const router = express.Router();

// POST /api/uploads   (multipart/form-data, field name: files)
router.post('/', verifyToken, (req, res) => {
  upload.array('files', 10)(req, res, (err) => {
    if (err) {
      const message = err.code === 'LIMIT_FILE_SIZE'
        ? `File is too large (max ${process.env.MAX_UPLOAD_MB || 60} MB).`
        : err.message;
      return res.status(400).json({ success: false, message });
    }
    const received = req.files || [];
    if (!received.length) return res.status(400).json({ success: false, message: 'No file received.' });

    (async () => {
      const files = [];
      for (const f of received) {
        try {
          if (dbReady()) {
            await saveFileToDb(f.path, f.filename, f.mimetype, f.originalname);   // stored in MongoDB
          } else {
            fs.copyFileSync(f.path, path.join(UPLOAD_DIR, f.filename));           // fallback: disk
          }
          files.push({ type: f.mimetype.startsWith('video/') ? 'video' : 'image', url: `/uploads/${f.filename}`, name: f.originalname, size: f.size });
        } finally {
          fs.unlink(f.path, () => {});
        }
      }
      return res.status(201).json({ success: true, data: files });
    })().catch((error) => {
      console.error('Upload save error:', error.message);
      received.forEach((f) => fs.unlink(f.path, () => {}));
      return res.status(500).json({ success: false, message: 'Could not save the file. Please try again.' });
    });
    return undefined;
  });
});

export default router;
