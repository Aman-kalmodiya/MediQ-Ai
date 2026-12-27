const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const {
  getDoctorQueue,
  getPosition,
  broadcastQueue,
  notifyClosed,
  doctorRow,
  todayString,
} = require('../services/queue');

const NEXT_STATUS = {
  booked: ['in_consultation', 'cancelled'],
  in_queue: ['in_consultation', 'cancelled'],
  in_consultation: ['completed'],
};

const findMyDoctor = async (user) => {
  const doctor = await Doctor.findOne({ userId: user._id });
  if (!doctor) throw new AppError(404, 'Doctor profile not found');
  return doctor;
};

exports.myQueue = asyncHandler(async (req, res) => {
  const doctor = await findMyDoctor(req.user);
  const wanted = String(req.query.date || '');
  const date = /^\d{4}-\d{2}-\d{2}$/.test(wanted) ? wanted : todayString();

  const queue = await getDoctorQueue(doctor._id, date);
  res.json({
    doctor: { id: doctor._id, name: doctor.name, department: doctor.department },
    date,
    queue: queue.map(doctorRow),
  });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const doctor = await findMyDoctor(req.user);

  const appointment = await Appointment.findOne({ _id: req.params.id, doctorId: doctor._id });
  if (!appointment) throw new AppError(404, 'Appointment not found');

  const allowed = NEXT_STATUS[appointment.status] || [];
  if (!allowed.includes(status)) {
    throw new AppError(400, `Cannot change status from ${appointment.status} to ${status}`);
  }

  appointment.status = status;
  await appointment.save();

  if (status === 'completed' || status === 'cancelled') notifyClosed(appointment);
  await broadcastQueue(doctor._id, appointment.slot.date);

  res.json({ id: appointment._id, status });
});

exports.position = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) throw new AppError(404, 'Appointment not found');

  const doctor = await Doctor.findById(appointment.doctorId).select('name department');
  const position = await getPosition(appointment);

  res.json({
    ...position,
    doctorName: doctor?.name,
    department: doctor?.department,
    slot: appointment.slot,
  });
});