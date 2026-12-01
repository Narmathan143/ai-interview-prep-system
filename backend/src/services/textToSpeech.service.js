const { env } = require('../config/env');
const ApiError = require('../utils/apiError');
const { ensureClient, assertTextLength, handleOpenAiError } = require('./openaiClient.service');

const MAX_TTS_CHARS = 4096;

const ALLOWED_VOICES = new Set([
  'alloy',
  'ash',
  'coral',
  'echo',
  'fable',
  'onyx',
  'nova',
  'sage',
  'shimmer',
]);

const FORMAT_CONTENT_TYPES = {
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  opus: 'audio/opus',
  aac: 'audio/aac',
  flac: 'audio/flac',
};

const validateTtsInput = ({ text, voice, format, speed }) => {
  assertTextLength(text, MAX_TTS_CHARS, 'text');

  const selectedVoice = String(voice || env.openaiTtsVoice || 'alloy').trim().toLowerCase();
  if (!ALLOWED_VOICES.has(selectedVoice)) {
    throw new ApiError(
      400,
      `Unsupported TTS voice "${selectedVoice}". Allowed voices: ${Array.from(ALLOWED_VOICES).join(', ')}.`,
      'INVALID_TTS_VOICE'
    );
  }

  const selectedFormat = String(format || 'mp3').trim().toLowerCase();
  if (!FORMAT_CONTENT_TYPES[selectedFormat]) {
    throw new ApiError(
      400,
      `Unsupported audio format "${selectedFormat}". Allowed formats: ${Object.keys(FORMAT_CONTENT_TYPES).join(', ')}.`,
      'INVALID_TTS_FORMAT'
    );
  }

  const parsedSpeed = speed === undefined || speed === null ? 1.0 : Number(speed);
  if (!Number.isFinite(parsedSpeed) || parsedSpeed < 0.25 || parsedSpeed > 4.0) {
    throw new ApiError(400, 'TTS speed must be a number between 0.25 and 4.0.', 'INVALID_TTS_SPEED');
  }

  return {
    cleanedText: text.trim(),
    voice: selectedVoice,
    format: selectedFormat,
    contentType: FORMAT_CONTENT_TYPES[selectedFormat],
    speed: parsedSpeed,
  };
};

const synthesizeSpeech = async (text, { voice, format = 'mp3', speed = 1.0 } = {}) => {
  const validated = validateTtsInput({ text, voice, format, speed });
  const client = ensureClient();

  try {
    const response = await client.audio.speech.create({
      model: env.openaiTtsModel,
      voice: validated.voice,
      input: validated.cleanedText,
      response_format: validated.format,
      speed: validated.speed,
    });

    const arrayBuffer = await response.arrayBuffer();
    const audioBuffer = Buffer.from(arrayBuffer);

    if (audioBuffer.length === 0) {
      throw new ApiError(502, 'Text-to-speech service returned an empty audio buffer.', 'EMPTY_TTS_AUDIO');
    }

    return {
      audioBuffer,
      contentType: validated.contentType,
      format: validated.format,
      voice: validated.voice,
      speed: validated.speed,
      model: env.openaiTtsModel,
      byteLength: audioBuffer.length,
    };
  } catch (err) {
    return handleOpenAiError(err, 'synthesizing interviewer speech');
  }
};

module.exports = {
  MAX_TTS_CHARS,
  ALLOWED_VOICES,
  FORMAT_CONTENT_TYPES,
  validateTtsInput,
  synthesizeSpeech,
};
