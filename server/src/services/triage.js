const { askGemini, DEPARTMENTS, URGENCIES } = require('./gemini');
const TriageLog = require('../models/TriageLog');

const EMERGENCY_KEYWORDS = [
  'unconscious',
  'unresponsive',
  'not breathing',
  'cannot breathe',
  "can't breathe",
  'cant breathe',
  'heavy bleeding',
  'severe bleeding',
  'heart attack',
  'seizure',
  'overdose',
  'poison',
  'suicide',
  'behosh',
  'bebhosh',
  'saans nahi',
  'bahut khoon',
  'khoon nahi ruk',
  'dil ka daura',
  'lakwa',
  'zeher',
  'बेहोश',
  'सांस नहीं',
  'बहुत खून',
  'दिल का दौरा',
  'लकवा',
  'जहर',
];

const FALLBACK = {
  department: 'General Medicine',
  urgency: 'medium',
  reason: 'AI is not available right now. Please consult a General Physician.',
};

const normalize = (text) =>
  String(text).toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();

const hasEmergencyKeyword = (text) => {
  const clean = normalize(text);
  return EMERGENCY_KEYWORDS.some((word) => clean.includes(word));
};

const cleanAiResult = (result) => {
  if (!result || typeof result !== 'object') return null;
  if (!DEPARTMENTS.includes(result.department)) return null;
  if (!URGENCIES.includes(result.urgency)) return null;
  if (typeof result.reason !== 'string') return null;
  return {
    department: result.department,
    urgency: result.urgency,
    reason: result.reason.trim().slice(0, 300),
  };
};

const saveLog = async (symptoms, result) => {
  try {
    await TriageLog.create({
      symptoms: String(symptoms).slice(0, 500),
      urgency: result.urgency,
      department: result.department,
      isEmergency: result.urgency === 'emergency',
    });
  } catch (err) {
    console.error('Triage log failed:', err.message);
  }
};

async function triage(symptoms, { log = true } = {}) {
  if (hasEmergencyKeyword(symptoms)) {
    const result = {
      department: 'General Medicine',
      urgency: 'emergency',
      reason: 'Emergency warning sign found. Go to the Emergency Department now and call 108.',
      source: 'keyword',
    };
      if (log) await saveLog(symptoms, result);
    return { ...result, isEmergency: true };
  }

  let result = null;
  let source = 'ai';

  try {
    result = cleanAiResult(await askGemini(symptoms));
  } catch (err) {
    console.error('Gemini failed:', err.message);
  }

  if (!result) {
    result = { ...FALLBACK };
    source = 'fallback';
  }

    if (log) await saveLog(symptoms, result);
  return { ...result, isEmergency: result.urgency === 'emergency', source };
}

module.exports = { triage, hasEmergencyKeyword };
