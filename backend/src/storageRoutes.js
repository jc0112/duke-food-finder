import { Router } from 'express';
import multer from 'multer';
import { bucket } from './firebase.js';

const router = Router();

// Keep uploaded files in memory — no disk writes needed.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      cb(new Error('Only image files are allowed'));
      return;
    }
    cb(null, true);
  },
});

// POST /storage/upload
// Accepts a multipart/form-data request with a field named "image".
// Uploads the file to Firebase Storage and returns a permanent public URL.
router.post('/upload', upload.single('image'), async function (req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const { buffer, mimetype, originalname } = req.file;

    // Use a timestamp + sanitised filename so names never collide.
    const safeName = originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    const destination = `posts/${Date.now()}_${safeName}`;

    const fileRef = bucket.file(destination);

    await fileRef.save(buffer, {
      metadata: { contentType: mimetype },
    });

    // Make the file publicly readable so any device can load it by URL.
    await fileRef.makePublic();

    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${destination}`;

    return res.status(201).json({ url: publicUrl });
  } catch (error) {
    console.error('POST /storage/upload failed:', error.message);
    return res.status(500).json({ error: 'Image upload failed' });
  }
});

export default router;
