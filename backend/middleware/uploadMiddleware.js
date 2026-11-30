const multer = require('multer');
const AppError = require('../utils/appError');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(
      new AppError('Invalid file type. Only JPEG, PNG, and WebP images are allowed.', 400),
      false
    );
  }
  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

/**
 * Single image upload middleware for field name "image".
 */
const uploadSingleImage = (req, res, next) => {
  const handler = upload.single('image');
  handler(req, res, (err) => {
    if (!err) {
      return next();
    }
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError('Image size must not exceed 5 MB.', 400));
      }
      return next(new AppError(`File upload error: ${err.message}`, 400));
    }
    return next(err);
  });
};

module.exports = {
  uploadSingleImage,
};
