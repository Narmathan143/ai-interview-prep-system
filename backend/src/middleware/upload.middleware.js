const multer = require('multer');
const { env } = require('../config/env');
const { SUPPORTED_AUDIO_MIME_TYPES } = require('../services/speechToText.service');
const ApiError = require('../utils/apiError');

const uploadAudio = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.voiceMaxAudioMb * 1024 * 1024,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const normalizedMime = String(file.mimetype || '').split(';')[0].trim().toLowerCase();
    if (!SUPPORTED_AUDIO_MIME_TYPES.has(normalizedMime)) {
      return cb(
        new ApiError(
          400,
          `Unsupported audio format "${normalizedMime || 'unknown'}". Allowed formats: webm, wav, mp3, mp4, m4a, ogg, flac.`,
          'UNSUPPORTED_AUDIO_FORMAT'
        )
      );
    }
    return cb(null, true);
  },
});

const audioUploadMiddleware = uploadAudio.single('audio');

module.exports = {
  audioUploadMiddleware,
};
