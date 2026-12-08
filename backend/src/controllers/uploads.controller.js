const cloudinary = require('cloudinary').v2;

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

exports.uploadYatraCover = async (req, res, next) => {
  try {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      return res.status(503).json({
        success: false,
        message: 'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET on the backend.',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Choose a JPEG, PNG, or WebP cover image to upload.',
      });
    }
    if (!ALLOWED_IMAGE_TYPES.has(req.file.mimetype)) {
      return res.status(415).json({
        success: false,
        message: 'Only JPEG, PNG, and WebP images are supported.',
      });
    }
    if (req.file.size > MAX_IMAGE_BYTES) {
      return res.status(413).json({
        success: false,
        message: 'Cover images must be 5 MB or smaller.',
      });
    }

    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET,
      secure: true,
    });

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'yatra-covers',
          resource_type: 'image',
          transformation: [{ width: 1600, height: 900, crop: 'limit' }],
        },
        (error, uploadResult) => {
          if (error) return reject(error);
          if (!uploadResult?.secure_url) {
            return reject(new Error('Cloudinary did not return a secure image URL.'));
          }
          return resolve(uploadResult);
        }
      );
      uploadStream.end(req.file.buffer);
    });

    return res.status(201).json({
      success: true,
      secureUrl: result.secure_url,
      publicId: result.public_id,
    });
  } catch (error) {
    next(error);
  }
};
