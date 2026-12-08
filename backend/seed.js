const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Kapoor',
    specialization: 'Orthopedics',
    consultationFee: 650,
    isAvailable: true,
  },
  {
    name: 'Dr. Sneha Joshi',
    specialization: 'Pediatrics',
    consultationFee: 450,
    isAvailable: false,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Doctor.deleteMany({});
    const insertedDoctors = await Doctor.insertMany(SEED_DOCTORS);
    console.log(`[SEED] Inserted ${insertedDoctors.length} doctors (including 1 unavailable).`);

    // Upsert demo patient and doctor login accounts
    const patientPassword = await bcrypt.hash('Patient@123', 10);
    await User.findOneAndUpdate(
      { email: 'patient@medislot.com' },
      {
        name: 'Aarohi Patel',
        email: 'patient@medislot.com',
        password: patientPassword,
        phone: '9876543210',
        role: 'patient',
      },
      { upsert: true, new: true, runValidators: true }
    );

    const doctorPassword = await bcrypt.hash('Doctor@123', 10);
    await User.findOneAndUpdate(
      { email: 'doctor@medislot.com' },
      {
        name: 'Dr. Aarav Mehta',
        email: 'doctor@medislot.com',
        password: doctorPassword,
        phone: '9876543211',
        role: 'doctor',
      },
      { upsert: true, new: true, runValidators: true }
    );

    console.log('[SEED] Demo accounts ready:');
    console.log('       Patient -> patient@medislot.com / Patient@123');
    console.log('       Doctor  -> doctor@medislot.com  / Doctor@123');
  } catch (err) {
    console.error('[SEED] Error:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
