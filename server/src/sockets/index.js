const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { clientUrl, jwtSecret } = require('../config/env');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

let io = null;

function initSockets(httpServer) {
  io = new Server(httpServer, { cors: { origin: clientUrl } });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        const payload = jwt.verify(token, jwtSecret);
        socket.user = await User.findById(payload.id);
      } catch {
        socket.user = null;
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    socket.on('appointment:watch', (appointmentId) => {
      if (typeof appointmentId === 'string' && /^[a-f\d]{24}$/i.test(appointmentId)) {
        socket.join(`appointment:${appointmentId}`);
      }
    });

    socket.on('doctor:join', async () => {
      if (socket.user?.role !== 'doctor') return;
      const doctor = await Doctor.findOne({ userId: socket.user._id }).select('_id');
      if (doctor) socket.join(`doctor:${doctor._id}`);
    });
  });

  return io;
}

const getIo = () => io;

module.exports = { initSockets, getIo };