const Appointment = require('../models/Appointment');
const { getIo } = require('../sockets');

const URGENCY_RANK = { emergency: 0, high: 1, medium: 2, low: 3 };
const ACTIVE_STATUSES = ['booked', 'in_queue', 'in_consultation'];
const MINUTES_PER_PATIENT = 15;

const pad = (n) => String(n).padStart(2, '0');
const todayString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const sortQueue = (list) =>
  list.sort((a, b) => {
    const aNow = a.status === 'in_consultation' ? 0 : 1;
    const bNow = b.status === 'in_consultation' ? 0 : 1;
    if (aNow !== bNow) return aNow - bNow;
    const byUrgency = URGENCY_RANK[a.aiUrgency] - URGENCY_RANK[b.aiUrgency];
    if (byUrgency !== 0) return byUrgency;
    return a.tokenNumber - b.tokenNumber;
  });

async function getDoctorQueue(doctorId, date) {
  const list = await Appointment.find({
    doctorId,
    'slot.date': date,
    status: { $in: ACTIVE_STATUSES },
  }).populate('patientId', 'name');
  return sortQueue(list);
}

const positionPayload = (appointment, index) => ({
  appointmentId: String(appointment._id),
  status: appointment.status,
  tokenNumber: appointment.tokenNumber,
  ahead: index,
  estimatedMinutes: index * MINUTES_PER_PATIENT,
});

const closedPayload = (appointment) => ({
  appointmentId: String(appointment._id),
  status: appointment.status,
  tokenNumber: appointment.tokenNumber,
  ahead: null,
  estimatedMinutes: null,
});

const doctorRow = (a) => ({
  id: String(a._id),
  tokenNumber: a.tokenNumber,
  status: a.status,
  urgency: a.aiUrgency,
  patientName: a.patientId?.name || a.guestName || 'Patient',
  symptoms: a.symptoms,
  aiReason: a.aiReason,
  slot: a.slot,
});

async function getPosition(appointment) {
  if (!ACTIVE_STATUSES.includes(appointment.status)) return closedPayload(appointment);
  const queue = await getDoctorQueue(appointment.doctorId, appointment.slot.date);
  const index = queue.findIndex((a) => String(a._id) === String(appointment._id));
  return index === -1 ? closedPayload(appointment) : positionPayload(appointment, index);
}

async function broadcastQueue(doctorId, date) {
  const io = getIo();
  if (!io) return;
  const queue = await getDoctorQueue(doctorId, date);
  io.to(`doctor:${doctorId}`).emit('queue:update', { date, queue: queue.map(doctorRow) });
  queue.forEach((a, i) => {
    io.to(`appointment:${a._id}`).emit('token:position', positionPayload(a, i));
  });
}

function notifyClosed(appointment) {
  const io = getIo();
  if (io) io.to(`appointment:${appointment._id}`).emit('token:position', closedPayload(appointment));
}

module.exports = {
  getDoctorQueue,
  getPosition,
  broadcastQueue,
  notifyClosed,
  doctorRow,
  todayString,
};