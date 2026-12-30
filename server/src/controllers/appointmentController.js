const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { triage } = require('../services/triage');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { isPhone, isNonEmpty, collect } = require('../utils/validate');
const { broadcastQueue } = require('../services/queue');

async function claimSlot(doctorId, slotId) {
  const doctor = await Doctor.findOneAndUpdate(
    { _id: doctorId, slots: { $elemMatch: { _id: slotId, isBooked: false } } },
    { $set: { 'slots.$.isBooked': true } },
    { new: true }
  );
  if (!doctor) throw new AppError(409, 'This slot is no longer available');
  return { doctor, slot: doctor.slots.id(slotId) };
}

async function releaseSlot(doctorId, slotId) {
  await Doctor.updateOne(
    { _id: doctorId, 'slots._id': slotId },
    { $set: { 'slots.$.isBooked': false } }
  );
}

async function createAppointment({ doctorId, slotId, symptoms, who }) {
  const { doctor, slot } = await claimSlot(doctorId, slotId);

  try {
    const result = await triage(symptoms, { log: false });
      if (result.isEmergency) {
      throw new AppError(400, 'This looks like an emergency. Please go to the Emergency Department or call 108.');
    }
    const bookedToday = await Appointment.countDocuments({
      doctorId,
      'slot.date': slot.date,
      status: { $ne: 'cancelled' },
    });

    const appointment = await Appointment.create({
      ...who,
      doctorId,
      hospitalId: doctor.hospitalId,
      slot: { date: slot.date, startTime: slot.startTime, endTime: slot.endTime },
      symptoms,
      aiUrgency: result.urgency,
      aiDepartment: result.department,
      aiReason: result.reason,
      tokenNumber: bookedToday + 1,
    });
    
    broadcastQueue(doctorId, slot.date).catch((err) => console.error('Broadcast failed:', err.message));
    return { appointment, doctorName: doctor.name, department: doctor.department };
  } catch (err) {
    await releaseSlot(doctorId, slotId);
    throw err;
  }
}

const checkBooking = ({ doctorId, slotId, symptoms }) => ({
  doctorId: doctorId ? null : 'doctorId required',
  slotId: slotId ? null : 'slotId required',
  symptoms: isNonEmpty(symptoms, 3, 1000) ? null : 'Symptoms must be 3-1000 characters',
});

exports.bookLoggedIn = asyncHandler(async (req, res) => {
  const { doctorId, slotId, symptoms } = req.body;
  const errors = collect(checkBooking(req.body));
  if (errors.length) throw new AppError(400, errors.join(', '));

  const data = await createAppointment({
    doctorId,
    slotId,
    symptoms,
    who: { patientId: req.user._id },
  });
  res.status(201).json(data);
});

exports.bookGuest = asyncHandler(async (req, res) => {
  const { doctorId, slotId, symptoms, name, phone } = req.body;
  const errors = collect({
    ...checkBooking(req.body),
    name: isNonEmpty(name, 2, 80) ? null : 'Name must be 2-80 characters',
    phone: isPhone(phone) ? null : 'Phone must be a 10-digit Indian mobile number',
  });
  if (errors.length) throw new AppError(400, errors.join(', '));

  const data = await createAppointment({
    doctorId,
    slotId,
    symptoms,
    who: { guestName: name.trim(), guestPhone: phone.trim() },
  });
  res.status(201).json(data);
});

exports.my = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user._id })
    .populate('doctorId', 'name department')
    .populate('hospitalId', 'name city')
    .sort('-createdAt');
  res.json(appointments);
});