const express = require('express');
const multer = require('multer');
const uploadsController = require('../controllers/uploads.controller');
const { authenticate } = require('../middlewares/auth');

const router = express.Router();
const parseCoverImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return callback(new Error('Only JPEG, PNG, and WebP images are supported.'));
    }
    return callback(null, true);
  },
}).single('cover');

router.use(authenticate);
router.post('/yatra-cover', (req, res, next) => {
  parseCoverImage(req, res, (error) => {
    if (!error) return next();
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return res.status(status).json({ success: false, message: error.message });
  });
}, uploadsController.uploadYatraCover);

module.exports = router;
