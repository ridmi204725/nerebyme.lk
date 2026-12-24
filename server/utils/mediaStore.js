// Uploaded photos / videos are stored INSIDE MongoDB (GridFS), not only on the server's disk.
// Why: a disk folder is lost when the server is moved, re-deployed, or runs on a host with a temporary
// disk (Render / Railway / Heroku ...) - then every uploaded photo shows as "broken" while pasted links keep
// working. In the database they stay with the listing wherever the server runs.
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';

const BUCKET = 'media';
const MIME_BY_EXT = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime'
};

export const dbReady = () => mongoose.connection.readyState === 1 && mongoose.connection.db;
export const getBucket = () => new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: BUCKET });

// copy a file from disk into the database
export const saveFileToDb = (filePath, filename, contentType, originalName = '') => new Promise((resolve, reject) => {
  const upload = getBucket().openUploadStream(filename, { contentType, metadata: { originalName } });
  fs.createReadStream(filePath).on('error', reject).pipe(upload).on('error', reject).on('finish', () => resolve(filename));
});

// GET /uploads/:filename  (falls back to the old disk folder for files that are not in the database yet)
export const serveUpload = async (req, res, next) => {
  try {
    const filename = String(req.params.filename || '');
    if (!/^[\w.-]{3,200}$/.test(filename) || !dbReady()) return next();

    const bucket = getBucket();
    const [file] = await bucket.find({ filename }).limit(1).toArray();
    if (!file) return next();

    const total = file.length;
    const type = file.contentType || MIME_BY_EXT[path.extname(filename).toLowerCase()] || 'application/octet-stream';
    res.set({
      'Content-Type': type,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Cross-Origin-Resource-Policy': 'cross-origin',
      ETag: `"${file._id}"`
    });
    if (req.headers['if-none-match'] === `"${file._id}"`) return res.status(304).end();

    let start = 0; let end = total - 1;
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range && total > 0) {
      if (range[1] !== '') start = Number(range[1]);
      if (range[2] !== '') end = Math.min(Number(range[2]), total - 1);
      if (range[1] === '' && range[2] !== '') { start = Math.max(0, total - Number(range[2])); end = total - 1; }
      if (start > end || start >= total) { res.status(416).set('Content-Range', `bytes */${total}`); return res.end(); }
      res.status(206).set({ 'Content-Range': `bytes ${start}-${end}/${total}`, 'Content-Length': end - start + 1 });
    } else {
      res.set('Content-Length', total);
    }
    if (req.method === 'HEAD') return res.end();
    const stream = bucket.openDownloadStreamByName(filename, { start, end: end + 1 });
    stream.on('error', () => { if (!res.headersSent) res.status(404).end(); else res.end(); });
    return stream.pipe(res);
  } catch (error) {
    return next();
  }
};

// one-time import of files that were uploaded before (the old server/uploads folder)
export const migrateDiskUploads = async (uploadDir) => {
  try {
    if (!dbReady() || !fs.existsSync(uploadDir)) return;
    const bucket = getBucket();
    let imported = 0;
    for (const name of fs.readdirSync(uploadDir)) {
      const ext = path.extname(name).toLowerCase();
      if (!MIME_BY_EXT[ext]) continue;
      const exists = await bucket.find({ filename: name }).limit(1).hasNext();
      if (exists) continue;
      await saveFileToDb(path.join(uploadDir, name), name, MIME_BY_EXT[ext], name);
      imported += 1;
    }
    if (imported) console.log(`🖼️  Imported ${imported} existing upload(s) into the database.`);
  } catch (error) {
    console.error('Upload migration skipped:', error.message);
  }
};
