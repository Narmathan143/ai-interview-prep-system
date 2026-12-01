const { toFile } = require('openai');
const { env } = require('../config/env');
const ApiError = require('../utils/apiError');
const { ensureClient, handleOpenAiError } = require('./openaiClient.service');

const SUPPORTED_AUDIO_MIME_TYPES = new Set([
  'audio/webm',
  'audio/wav',
  'audio/x-wav',
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/ogg',
  'audio/flac',
]);

const FILLER_WORD_REGEX = /\b(um+|uh+|er+|ah+|like|actually|basically|you know)\b/gi;

const analyzeTranscriptMetrics = (transcript, durationSec = null) => {
  const cleaned = String(transcript || '').trim();
  const words = cleaned ? cleaned.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const fillerMatches = cleaned.match(FILLER_WORD_REGEX);
  const fillerWordCount = fillerMatches ? fillerMatches.length : 0;

  let wordsPerMinute = null;
  if (typeof durationSec === 'number' && Number.isFinite(durationSec) && durationSec > 0 && wordCount > 0) {
    wordsPerMinute = Math.round((wordCount / durationSec) * 60);
  }

  return {
    wordCount,
    fillerWordCount,
    wordsPerMinute,
  };
};

const validateAudioInput = ({ buffer, mimeType, originalName }) => {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new ApiError(400, 'Recorded audio file is missing or empty.', 'AUDIO_EMPTY');
  }

  const maxBytes = env.voiceMaxAudioMb * 1024 * 1024;
  if (buffer.length > maxBytes) {
    throw new ApiError(
      413,
      `Audio file exceeds maximum size of ${env.voiceMaxAudioMb} MB.`,
      'AUDIO_FILE_TOO_LARGE'
    );
  }

  const normalizedMime = String(mimeType || '').split(';')[0].trim().toLowerCase();
  if (!SUPPORTED_AUDIO_MIME_TYPES.has(normalizedMime)) {
    throw new ApiError(
      400,
      `Unsupported audio format "${normalizedMime || 'unknown'}". Supported formats: webm, wav, mp3, mp4, m4a, ogg, flac.`,
      'UNSUPPORTED_AUDIO_FORMAT'
    );
  }

  return {
    normalizedMime,
    filename: originalName || 'recording.webm',
  };
};

const transcribeAudioBuffer = async ({
  buffer,
  mimeType,
  originalName = 'recording.webm',
  language = 'en',
  durationSec = null,
}) => {
  const { normalizedMime, filename } = validateAudioInput({ buffer, mimeType, originalName });
  const client = ensureClient();

  try {
    const uploadableFile = await toFile(buffer, filename, { type: normalizedMime });
    const response = await client.audio.transcriptions.create({
      file: uploadableFile,
      model: env.openaiTranscriptionModel,
      language,
    });

    const transcript = typeof response?.text === 'string' ? response.text.trim() : '';
    if (!transcript) {
      throw new ApiError(
        502,
        'Speech-to-text service returned an empty transcript. Please speak clearly and retry.',
        'EMPTY_TRANSCRIPT'
      );
    }

    const parsedDuration =
      durationSec !== null && durationSec !== undefined && Number.isFinite(Number(durationSec))
        ? Number(durationSec)
        : null;

    return {
      transcript,
      language,
      model: env.openaiTranscriptionModel,
      metrics: analyzeTranscriptMetrics(transcript, parsedDuration),
    };
  } catch (err) {
    return handleOpenAiError(err, 'transcribing voice audio');
  }
};

const transcribeAudioStream = async (fileStream, { language = 'en' } = {}) => {
  if (!fileStream) {
    throw new ApiError(400, 'Audio file stream is required.', 'AUDIO_EMPTY');
  }

  const client = ensureClient();
  try {
    const response = await client.audio.transcriptions.create({
      file: fileStream,
      model: env.openaiTranscriptionModel,
      language,
    });
    const transcript = typeof response?.text === 'string' ? response.text.trim() : '';
    return {
      text: transcript,
      transcript,
      model: env.openaiTranscriptionModel,
      metrics: analyzeTranscriptMetrics(transcript),
    };
  } catch (err) {
    return handleOpenAiError(err, 'transcribing voice audio');
  }
};

module.exports = {
  SUPPORTED_AUDIO_MIME_TYPES,
  analyzeTranscriptMetrics,
  validateAudioInput,
  transcribeAudioBuffer,
  transcribeAudioStream,
};
