require('../config/env');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { fakerEN_IN: faker } = require('@faker-js/faker');
const connectDB = require('../config/db');
const User = require('../models/User');
const Hospital = require('../models/Hospital');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const TriageLog = require('../models/TriageLog');
const Report = require('../models/Report');

const DEPARTMENTS = [
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'General Medicine',
  'Pediatrics',
  'ENT',
  'Dermatology',
  'Gynecology',
];

const SAMPLE_SYMPTOMS = {
  Cardiology: 'chest pain and breathlessness',
  Neurology: 'severe headache and dizziness',
  Orthopedics: 'knee pain after a fall',
  'General Medicine': 'fever and body ache for 2 days',
  Pediatrics: 'child has cough and cold',
  ENT: 'ear pain and sore throat',
  Dermatology: 'skin rash and itching',
  Gynecology: 'irregular periods and pain',
};

const URGENCIES = ['low', 'low', 'medium', 'medium', 'medium', 'high', 'emergency'];

const pad = (n) => String(n).padStart(2, '0');
const dateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

function makeSlots() {
  const slots = [];
  for (let day = 0; day < 7; day++) {
    const date = dateStr(addDays(new Date(), day));
    for (let i = 0; i < 8; i++) {
      const start = 10 * 60 + i * 15;
      const end = start + 15;
      slots.push({
        date,
        startTime: `${pad(Math.floor(start / 60))}:${pad(start % 60)}`,
        endTime: `${pad(Math.floor(end / 60))}:${pad(end % 60)}`,
        isBooked: false,
      });
    }
  }
  return slots;
}

async function run() {
  await connectDB();

  await Promise.all(
    [User, Hospital, Doctor, Appointment, TriageLog, Report].map((m) => m.deleteMany({}))
  );

  const adminHash = await bcrypt.hash('Admin@123', 10);
  const doctorHash = await bcrypt.hash('Doctor@123', 10);
  const patientHash = await bcrypt.hash('Patient@123', 10);

  await User.create({
    name: 'Admin User',
    email: 'admin@mediqueue.test',
    passwordHash: adminHash,
    role: 'admin',
  });

  const hospitals = await Hospital.insertMany([
    { name: 'City Care Hospital', city: 'Indore', address: 'Dummy Road, Indore', phone: '0731-0000001', departments: DEPARTMENTS },
    { name: 'Lifeline Medical Centre', city: 'Bhopal', address: 'Dummy Nagar, Bhopal', phone: '0755-0000002', departments: DEPARTMENTS },
    { name: 'Sanjeevani Hospital', city: 'Dewas', address: 'Dummy Chowk, Dewas', phone: '07272-000003', departments: DEPARTMENTS.slice(0, 6) },
    { name: 'Arogya Multispeciality', city: 'Ujjain', address: 'Dummy Marg, Ujjain', phone: '0734-0000004', departments: DEPARTMENTS },
  ]);

  const doctors = [];
  for (let i = 0; i < 18; i++) {
    const hospital = hospitals[i % hospitals.length];
    const department = hospital.departments[i % hospital.departments.length];
    const name = `Dr. ${faker.person.fullName()}`;

    const user = await User.create({
      name,
      email: `doctor${i + 1}@mediqueue.test`,
      passwordHash: doctorHash,
      role: 'doctor',
    });

    doctors.push(
      await Doctor.create({
        userId: user._id,
        name,
        department,
        hospitalId: hospital._id,
        experienceYears: faker.number.int({ min: 2, max: 30 }),
        photoUrl: '',
        slots: makeSlots(),
      })
    );
  }

  const patients = [];
  for (let i = 0; i < 50; i++) {
    patients.push(
      await User.create({
        name: faker.person.fullName(),
        email: `patient${i + 1}@mediqueue.test`,
        phone: `${faker.helpers.arrayElement(['7', '8', '9'])}${faker.string.numeric(9)}`,
        passwordHash: patientHash,
        role: 'patient',
      })
    );
  }

  const tokenCounter = {};
  for (let i = 0; i < 120; i++) {
    const doctor = faker.helpers.arrayElement(doctors);
    const daysAgo = faker.number.int({ min: 0, max: 14 });
    const created = addDays(new Date(), -daysAgo);
    created.setHours(faker.number.int({ min: 9, max: 18 }), faker.number.int({ min: 0, max: 59 }), 0, 0);

    const date = dateStr(created);
    const key = `${doctor._id}-${date}`;
    tokenCounter[key] = (tokenCounter[key] || 0) + 1;

    const urgency = faker.helpers.arrayElement(URGENCIES);
    const isGuest = i % 5 === 0;
    const patient = faker.helpers.arrayElement(patients);

    await Appointment.create({
      ...(isGuest
        ? { guestName: faker.person.fullName(), guestPhone: `9${faker.string.numeric(9)}` }
        : { patientId: patient._id }),
      doctorId: doctor._id,
      hospitalId: doctor.hospitalId,
      slot: { date, startTime: '10:00', endTime: '10:15' },
      symptoms: SAMPLE_SYMPTOMS[doctor.department],
      aiUrgency: urgency,
      aiDepartment: doctor.department,
      aiReason: 'Dummy seed data',
      tokenNumber: tokenCounter[key],
      status: daysAgo === 0 ? 'in_queue' : 'completed',
      createdAt: created,
    });

    await TriageLog.create({
      symptoms: SAMPLE_SYMPTOMS[doctor.department],
      urgency,
      department: doctor.department,
      isEmergency: urgency === 'emergency',
      createdAt: created,
    });
  }

  console.log('Seed done.');
  console.log('Admin   : admin@mediqueue.test / Admin@123');
  console.log('Doctors : doctor1@mediqueue.test ... doctor18@mediqueue.test / Doctor@123');
  console.log('Patients: patient1@mediqueue.test ... patient50@mediqueue.test / Patient@123');

  await mongoose.disconnect();
}

run().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect();
  process.exit(1);
});