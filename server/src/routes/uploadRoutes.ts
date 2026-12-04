import express from 'express';
import { upload } from '../middleware/upload';
import { uploadImageAsset } from '../config/cloudinary';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// POST /api/upload
router.post('/', authenticate, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }
    const folder = req.body.assetType === 'try-on' ? 'shringarika/try-on-assets' : 'shringarika';
    const result = await uploadImageAsset(req.file.path, req.file.filename, folder);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

export default router;

