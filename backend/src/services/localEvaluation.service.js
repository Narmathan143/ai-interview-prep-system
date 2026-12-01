const { findBankQuestionByPrompt } = require('../config/questionBank');

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'been', 'will', 'would', 'could',
  'should', 'into', 'about', 'what', 'when', 'where', 'which', 'while', 'your', 'their', 'there',
  'they', 'them', 'then', 'than', 'also', 'just', 'very', 'more', 'most', 'some', 'such', 'only',
  'make', 'made', 'using', 'used', 'does', 'doing', 'done', 'being', 'each', 'other', 'over',
  'between', 'through', 'because', 'before', 'after', 'during', 'without', 'explain', 'describe',
  'compare', 'tell', 'brief', 'example',
]);

const FILLER_REGEX = /\b(um+|uh+|er+|ah+|like|actually|basically|you know|kind of|sort of)\b/gi;

const REASONING_MARKERS = [
  'because', 'therefore', 'since', 'however', 'trade-off', 'tradeoff', 'advantage', 'disadvantage',
  'pros', 'cons', 'for example', 'for instance', 'in my project', 'first', 'second', 'finally',
  'step', 'approach', 'solution', 'result', 'impact', 'optimize', 'scale', 'security', 'error',
  'exception', 'edge case', 'complexity', 'prevent', 'ensure', 'instead', 'whereas',
];

const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(value)));

const tokenize = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2);

const extractMeaningfulTokens = (text) =>
  Array.from(new Set(tokenize(text).filter((w) => w.length >= 3 && !STOP_WORDS.has(w))));

const tokenMatches = (answerTextLower, answerTokenSet, term) => {
  const normalized = String(term || '').toLowerCase().trim();
  if (!normalized) return false;
  if (normalized.includes(' ')) {
    return answerTextLower.includes(normalized);
  }
  if (answerTokenSet.has(normalized)) return true;
  if (normalized.length >= 5) {
    const stem = normalized.slice(0, normalized.length - 1);
    for (const token of answerTokenSet) {
      if (token.startsWith(stem) || normalized.startsWith(token.slice(0, Math.max(4, token.length - 1)))) {
        if (Math.abs(token.length - normalized.length) <= 3) {
          return true;
        }
      }
    }
  }
  return false;
};

const evaluateAnswer = ({
  jobRoleTitle = 'Software Developer',
  difficulty = 'medium',
  questionPrompt = '',
  expectedKeyPoints = [],
  answerText = '',
  inputMode = 'voice',
  voiceMetadata = {},
}) => {
  const cleanedAnswer = String(answerText || '').trim();
  const answerLower = cleanedAnswer.toLowerCase();
  const rawTokens = tokenize(cleanedAnswer);
  const wordCount = rawTokens.length;
  const answerTokenSet = new Set(rawTokens);
  const uniqueRatio = wordCount > 0 ? answerTokenSet.size / wordCount : 0;

  const bankItem = findBankQuestionByPrompt(questionPrompt);
  const effectiveKeyPoints =
    Array.isArray(expectedKeyPoints) && expectedKeyPoints.length > 0
      ? expectedKeyPoints
      : bankItem?.expectedKeyPoints || [];
  const bankKeywords = bankItem?.keywords || [];

  // 1. Key-point & technical keyword coverage
  const matchedKeyPoints = [];
  const missedKeyPoints = [];

  for (const point of effectiveKeyPoints) {
    const pointTokens = extractMeaningfulTokens(point);
    if (pointTokens.length === 0) continue;
    const hitCount = pointTokens.filter((t) => tokenMatches(answerLower, answerTokenSet, t)).length;
    const ratio = hitCount / pointTokens.length;
    if (ratio >= 0.3 || hitCount >= 2) {
      matchedKeyPoints.push(point);
    } else {
      missedKeyPoints.push(point);
    }
  }

  const keyPointCoverage =
    effectiveKeyPoints.length > 0 ? matchedKeyPoints.length / effectiveKeyPoints.length : 0;

  const keywordHits = bankKeywords.filter((kw) => tokenMatches(answerLower, answerTokenSet, kw));
  const missingKeywords = bankKeywords
    .filter((kw) => !tokenMatches(answerLower, answerTokenSet, kw))
    .slice(0, 6);
  const keywordCoverage = bankKeywords.length > 0 ? keywordHits.length / bankKeywords.length : keyPointCoverage;

  // 2. Question prompt relevance
  const promptTokens = extractMeaningfulTokens(questionPrompt);
  const promptOverlap =
    promptTokens.length > 0
      ? promptTokens.filter((t) => tokenMatches(answerLower, answerTokenSet, t)).length / promptTokens.length
      : 0;

  // 3. Length & substance factor
  const minExpectedWords = difficulty === 'hard' ? 45 : difficulty === 'medium' ? 35 : 25;
  let lengthFactor = 1;
  if (wordCount < 6) {
    lengthFactor = 0.2;
  } else if (wordCount < 15) {
    lengthFactor = 0.45;
  } else if (wordCount < minExpectedWords) {
    lengthFactor = 0.72 + ((wordCount - 15) / Math.max(1, minExpectedWords - 15)) * 0.28;
  }

  // Detect repetitive filler text
  const repetitionPenalty = wordCount >= 12 && uniqueRatio < 0.35 ? 25 : 0;

  // 4. Technical Knowledge (0-100)
  const rawTechnical = (keyPointCoverage * 65 + keywordCoverage * 35) * lengthFactor;
  const technicalKnowledge = clamp(
    wordCount < 8 ? Math.min(25, rawTechnical) : Math.max(20, rawTechnical + (wordCount >= minExpectedWords ? 12 : 4)) - repetitionPenalty
  );

  // 5. Relevance (0-100)
  const rawRelevance = (promptOverlap * 40 + keyPointCoverage * 40 + keywordCoverage * 20) * lengthFactor;
  const relevance = clamp(
    wordCount < 8 ? Math.min(30, rawRelevance) : Math.max(25, rawRelevance + 16) - repetitionPenalty
  );

  // 6. Clarity (0-100)
  const sentences = cleanedAnswer
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const avgWordsPerSentence = sentences.length > 0 ? wordCount / sentences.length : wordCount;
  const fillerMatches = cleanedAnswer.match(FILLER_REGEX);
  const fillerWordCount =
    typeof voiceMetadata?.fillerWordCount === 'number'
      ? voiceMetadata.fillerWordCount
      : fillerMatches
        ? fillerMatches.length
        : 0;
  const fillerRatio = wordCount > 0 ? fillerWordCount / wordCount : 0;

  let clarityBase = 62;
  if (wordCount >= 25 && wordCount <= 260) clarityBase += 18;
  else if (wordCount >= 15) clarityBase += 8;
  else clarityBase -= 28;

  if (sentences.length >= 2 && avgWordsPerSentence <= 32) clarityBase += 10;
  if (fillerRatio > 0.08) clarityBase -= 18;
  else if (fillerRatio > 0.04) clarityBase -= 8;
  else if (wordCount >= 20 && fillerWordCount === 0) clarityBase += 6;

  const wpm = Number(voiceMetadata?.wordsPerMinute);
  if (inputMode === 'voice' && Number.isFinite(wpm) && wpm > 0) {
    if (wpm >= 105 && wpm <= 165) clarityBase += 4;
    else if (wpm < 75 || wpm > 200) clarityBase -= 8;
  }
  const clarity = clamp(clarityBase - repetitionPenalty);

  // 7. Problem-Solving & Structure (0-100)
  const reasoningHits = REASONING_MARKERS.filter((marker) => answerLower.includes(marker));
  const reasoningScore = Math.min(45, reasoningHits.length * 10);
  const problemSolving = clamp(
    (25 + reasoningScore + keyPointCoverage * 35) * lengthFactor - repetitionPenalty
  );

  // 8. Confidence (0-100)
  let confidenceBase = 55 + Math.min(25, (wordCount / Math.max(1, minExpectedWords)) * 20);
  if (fillerWordCount >= 4) confidenceBase -= 14;
  else if (fillerWordCount >= 2) confidenceBase -= 6;
  else if (wordCount >= 25) confidenceBase += 8;
  if (matchedKeyPoints.length >= 2) confidenceBase += 8;
  const confidenceScore = clamp(confidenceBase - repetitionPenalty);

  // 9. Overall weighted score
  const overallScore = clamp(
    technicalKnowledge * 0.35 +
      relevance * 0.25 +
      clarity * 0.2 +
      problemSolving * 0.2
  );

  // Build specific strengths, weaknesses, and suggestions
  const strengths = [];
  const weaknesses = [];
  const suggestions = [];

  if (matchedKeyPoints.length > 0) {
    strengths.push(
      `Covered ${matchedKeyPoints.length} of ${effectiveKeyPoints.length} expected core concept(s), including: ${matchedKeyPoints[0]}.`
    );
  }
  if (clarity >= 75) {
    strengths.push('Clear, well-structured explanation with strong readability.');
  }
  if (reasoningHits.length >= 2) {
    strengths.push('Demonstrated structured reasoning with examples, trade-offs, or step-by-step logic.');
  }
  if (inputMode === 'voice' && fillerWordCount <= 1 && wordCount >= 25) {
    strengths.push('Steady spoken delivery with minimal filler words.');
  }
  if (strengths.length === 0) {
    strengths.push('Attempted the question directly and provided a starting response to build upon.');
  }

  if (wordCount < minExpectedWords) {
    weaknesses.push(
      `Answer is relatively brief (${wordCount} words) for a ${difficulty}-level ${jobRoleTitle} question.`
    );
    suggestions.push(
      `Aim for at least ${minExpectedWords}–80 words with a direct definition, mechanism, and one concrete project example.`
    );
  }

  if (missedKeyPoints.length > 0) {
    const topMissed = missedKeyPoints.slice(0, 2);
    weaknesses.push(`Missed key points: ${topMissed.join('; ')}.`);
    suggestions.push(`Strengthen your response by explicitly addressing: ${topMissed[0]}.`);
  }

  if (reasoningHits.length < 2) {
    weaknesses.push('Limited explanation of trade-offs, real-world examples, or step-by-step reasoning.');
    suggestions.push('Include a brief real-world example or explain why this approach works better than alternatives.');
  }

  if (fillerWordCount >= 3) {
    weaknesses.push(`Detected ${fillerWordCount} filler words (such as "um", "like", or "actually") which reduce delivery polish.`);
    suggestions.push('Pause briefly between thoughts instead of using filler words during spoken answers.');
  }

  if (suggestions.length === 0) {
    suggestions.push('Maintain this structure and add brief performance or edge-case trade-offs for senior-level depth.');
  }

  const performanceBand =
    overallScore >= 80
      ? 'Strong response'
      : overallScore >= 60
        ? 'Solid foundational response'
        : overallScore >= 40
          ? 'Developing response'
          : 'Brief or incomplete response';

  const feedback = [
    `${performanceBand} (${overallScore}/100) for this ${difficulty}-level question.`,
    matchedKeyPoints.length > 0
      ? `You addressed ${matchedKeyPoints.length}/${effectiveKeyPoints.length} key expected concepts.`
      : 'Key technical concepts expected for this question were not clearly articulated.',
    missedKeyPoints.length > 0
      ? `To improve your score, elaborate on ${missedKeyPoints[0].toLowerCase()}.`
      : 'Adding a short real-world project example would make this answer even stronger.',
  ].join(' ');

  const improvedAnswer =
    bankItem?.sampleAnswer ||
    (effectiveKeyPoints.length > 0
      ? `A strong answer should clearly cover the following points: ${effectiveKeyPoints.join('. ')}.`
      : 'Structure your response by defining the core concept clearly, explaining how it works step by step, discussing trade-offs, and giving a concrete example from your project experience.');

  const scores = {
    overallScore,
    technicalKnowledge,
    relevance,
    clarity,
    problemSolving,
    confidenceScore,
  };

  return {
    scores,
    strengths,
    weaknesses,
    matchedKeywords: keywordHits,
    missingKeywords,
    suggestions,
    improvedAnswer,
    feedback,
    isEvaluated: true,
    overallScore,
    technicalKnowledge,
    technicalAccuracy: technicalKnowledge,
    relevance,
    clarity,
    communicationClarity: clarity,
    problemSolving,
    confidenceScore,
    improvements: suggestions,
    idealAnswerSummary: improvedAnswer,
    evaluatedAt: new Date(),
    aiModel: 'local-rule-based-v1',
  };
};

const generateInterviewReportSummary = ({
  jobRoleTitle,
  interviewType,
  difficulty,
  overallScore,
  categoryScores,
  evaluatedItems = [],
}) => {
  const answeredCount = evaluatedItems.filter((item) => item.answered).length;
  const totalCount = evaluatedItems.length;

  const dimensions = [
    { key: 'Technical Knowledge', score: categoryScores.technicalKnowledge ?? 0 },
    { key: 'Relevance', score: categoryScores.relevance ?? 0 },
    { key: 'Clarity', score: categoryScores.clarity ?? 0 },
    { key: 'Problem-Solving', score: categoryScores.problemSolving ?? 0 },
  ].sort((a, b) => b.score - a.score);

  const strongest = dimensions[0];
  const weakest = dimensions[dimensions.length - 1];

  const strengths = [
    `Strongest dimension: ${strongest.key} (${strongest.score}/100).`,
  ];
  if (answeredCount === totalCount && totalCount > 0) {
    strengths.push(`Completed all ${totalCount} interview questions for ${jobRoleTitle}.`);
  }
  const highScoring = evaluatedItems.filter((i) => i.answered && i.score >= 75);
  if (highScoring.length > 0) {
    strengths.push(`Scored 75+ on ${highScoring.length} of ${answeredCount} answered question(s).`);
  }

  const weaknesses = [];
  if (weakest.score < 75) {
    weaknesses.push(`Primary growth area: ${weakest.key} (${weakest.score}/100).`);
  }
  if (answeredCount < totalCount) {
    weaknesses.push(`${totalCount - answeredCount} question(s) were skipped without a submitted response.`);
  }
  const lowScoring = evaluatedItems.filter((i) => i.answered && i.score < 55);
  if (lowScoring.length > 0) {
    weaknesses.push(`${lowScoring.length} response(s) lacked depth or missed expected core concepts.`);
  }
  if (weaknesses.length === 0) {
    weaknesses.push('Minor opportunities remain to add deeper edge-case and architectural trade-offs.');
  }

  const suggestions = [
    `Review the improved model answers below for questions where your score was under 75.`,
    `Practice speaking structured 45–90 second answers (Definition → How it works → Project Example → Trade-offs) to boost ${weakest.key}.`,
    `Retry a ${difficulty === 'easy' ? 'medium' : difficulty === 'medium' ? 'hard' : 'hard'} ${jobRoleTitle} interview once you have revised the missed concepts.`,
  ];

  const readinessText =
    overallScore >= 85
      ? 'You demonstrated strong interview readiness'
      : overallScore >= 70
        ? 'You are close to interview-ready'
        : overallScore >= 50
          ? 'You show a developing foundation with clear areas to sharpen'
          : 'You need further structured practice on core concepts';

  const summary = `${readinessText} for the ${jobRoleTitle} (${difficulty} ${interviewType}) mock interview, earning an overall score of ${overallScore}/100 across ${answeredCount}/${totalCount} answered questions. Your strongest area was ${strongest.key} (${strongest.score}/100), while ${weakest.key} (${weakest.score}/100) offers the highest opportunity for improvement.`;

  return {
    summary,
    strengths,
    weaknesses,
    areasForImprovement: weaknesses,
    suggestions,
    recommendations: suggestions,
    aiModel: 'local-rule-based-v1',
  };
};

module.exports = {
  evaluateAnswer,
  generateInterviewReportSummary,
};
