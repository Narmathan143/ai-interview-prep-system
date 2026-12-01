const Question = require('../models/Question.model');
const { env } = require('../config/env');
const openaiClient = require('../services/openaiClient.service');
const speechToTextService = require('../services/speechToText.service');
const textToSpeechService = require('../services/textToSpeech.service');
const ApiError = require('../utils/apiError');

const getVoiceStatus = (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      configured: openaiClient.isConfigured(),
      speechToText: {
        model: env.openaiTranscriptionModel,
        maxAudioSizeMb: env.voiceMaxAudioMb,
        supportedMimeTypes: Array.from(speechToTextService.SUPPORTED_AUDIO_MIME_TYPES),
      },
      textToSpeech: {
        model: env.openaiTtsModel,
        defaultVoice: env.openaiTtsVoice,
        supportedVoices: Array.from(textToSpeechService.ALLOWED_VOICES),
        supportedFormats: Object.keys(textToSpeechService.FORMAT_CONTENT_TYPES),
        maxTextChars: textToSpeechService.MAX_TTS_CHARS,
      },
    },
  });
};

const transcribeAudio = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(
        new ApiError(
          400,
          'No audio file uploaded. Send multipart/form-data with field name "audio".',
          'AUDIO_FILE_REQUIRED'
        )
      );
    }

    const result = await speechToTextService.transcribeAudioBuffer({
      buffer: req.file.buffer,
      mimeType: req.file.mimetype,
      originalName: req.file.originalname,
      language: req.body.language || 'en',
      durationSec: req.body.durationSec ?? null,
    });

    return res.status(200).json({
      success: true,
      message: 'Audio transcribed successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
};

const speakText = async (req, res, next) => {
  try {
    const { text, voice, format, speed } = req.body;
    const result = await textToSpeechService.synthesizeSpeech(text, {
      voice,
      format,
      speed,
    });

    res.set({
      'Content-Type': result.contentType,
      'Content-Length': String(result.byteLength),
      'Cache-Control': 'no-store',
      'X-TTS-Voice': result.voice,
      'X-TTS-Model': result.model,
    });

    return res.status(200).send(result.audioBuffer);
  } catch (err) {
    return next(err);
  }
};

const speakQuestion = async (req, res, next) => {
  try {
    const question = await Question.findOne({
      _id: req.params.questionId,
      user: req.user._id,
    });

    if (!question) {
      return next(new ApiError(404, 'Interview question not found.', 'QUESTION_NOT_FOUND'));
    }

    const result = await textToSpeechService.synthesizeSpeech(question.prompt, {
      voice: req.query.voice,
      format: req.query.format,
      speed: req.query.speed,
    });

    res.set({
      'Content-Type': result.contentType,
      'Content-Length': String(result.byteLength),
      'Cache-Control': 'no-store',
      'X-Question-Id': question._id.toString(),
      'X-TTS-Voice': result.voice,
      'X-TTS-Model': result.model,
    });

    return res.status(200).send(result.audioBuffer);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getVoiceStatus,
  transcribeAudio,
  speakText,
  speakQuestion,
};
