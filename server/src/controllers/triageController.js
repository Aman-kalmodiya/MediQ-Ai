const { triage } = require('../services/triage');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { isPhone, isNonEmpty, collect } = require('../utils/validate');

const checkSymptoms = (symptoms) =>
  isNonEmpty(symptoms, 3, 1000) ? null : 'Symptoms must be 3-1000 characters';

const buildAction = (result) => {
  if (result.isEmergency) {
    return { type: 'emergency', message: 'Go to the Emergency Department now.', callNumber: '108' };
  }
  if (result.urgency === 'high') {
    return { type: 'urgent', message: 'Please see a doctor within a few hours.', callNumber: '108' };
  }
  return { type: 'normal', message: 'You can book a doctor slot.' };
};

exports.emergency = asyncHandler(async (req, res) => {
  const errors = collect({ symptoms: checkSymptoms(req.body.symptoms) });
  if (errors.length) throw new AppError(400, errors.join(', '));

  const result = await triage(req.body.symptoms);
  res.json({ triage: result, action: buildAction(result) });
});

exports.guest = asyncHandler(async (req, res) => {
  const { name, phone, symptoms } = req.body;
  const errors = collect({
    name: isNonEmpty(name, 2, 80) ? null : 'Name must be 2-80 characters',
    phone: isPhone(phone) ? null : 'Phone must be a 10-digit Indian mobile number',
    symptoms: checkSymptoms(symptoms),
  });
  if (errors.length) throw new AppError(400, errors.join(', '));

  const result = await triage(symptoms);
  res.json({
    guest: { name: name.trim(), phone: phone.trim() },
    triage: result,
    action: buildAction(result),
  });
});

exports.loggedIn = asyncHandler(async (req, res) => {
  const errors = collect({ symptoms: checkSymptoms(req.body.symptoms) });
  if (errors.length) throw new AppError(400, errors.join(', '));

  const result = await triage(req.body.symptoms);
  res.json({ triage: result, action: buildAction(result) });
});