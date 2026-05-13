const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/modules/auth/model/User');
const Attendance = require('./src/modules/attendance/model/Attendance');

dotenv.config();

const users = [
  {
    username: 'admin_user',
    email: 'admin@zenithflowtech.com',
    password: 'Password123!',
    role: 'Admin',
    department: 'Executive',
    employmentType: 'Full Time',
    designation: 'System Administrator',
    profileCompleted: true
  },
  {
    username: 'hr_manager',
    email: 'hr@zenithflowtech.com',
    password: 'Password123!',
    role: 'HR',
    department: 'HR',
    employmentType: 'Full Time',
    designation: 'HR Lead',
    profileCompleted: true
  },
  {
    username: 'finance_lead',
    email: 'finance@zenithflowtech.com',
    password: 'Password123!',
    role: 'Finance Manager',
    department: 'Finance',
    employmentType: 'Full Time',
    designation: 'Finance Head',
    profileCompleted: true
  },
  {
    username: 'dept_manager',
    email: 'manager@zenithflowtech.com',
    password: 'Password123!',
    role: 'Manager',
    department: 'Engineering',
    employmentType: 'Full Time',
    designation: 'Engineering Manager',
    profileCompleted: true
  },
  {
    username: 'test_employee',
    email: 'employee@zenithflowtech.com',
    password: 'Password123!',
    role: 'Employee',
    department: 'Engineering',
    employmentType: 'Part Time',
    designation: 'Software Engineer',
    profileCompleted: true
  },
  {
    username: 'jawad_executive',
    email: 'jawadakhtar191.ja@gmail.com',
    password: 'j.A123456',
    role: 'Executive',
    department: 'Executive',
    employmentType: 'Full Time',
    designation: 'CEO',
    profileCompleted: true
  }
];

const seedData = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Clear existing
    console.log('Clearing old data...');
    await User.deleteMany({ email: { $in: users.map(u => u.email) } });
    await Attendance.deleteMany({});
    
    // Create users
    console.log('Creating users...');
    const createdUsers = await User.create(users);
    const engineeringManager = createdUsers.find(user => user.role === 'Manager');
    await User.updateMany(
      { role: 'Employee' },
      { manager: engineeringManager?._id }
    );
    
    // Create dummy attendance for today and last week
    console.log('Creating attendance records...');
    const today = new Date().setHours(0, 0, 0, 0);
    const attendanceRecords = [];

    createdUsers.forEach(user => {
      const requiredWorkMinutes = user.employmentType === 'Part Time' ? 240 : 540;

      // Today's record
      attendanceRecords.push({
        user: user._id,
        date: today,
        checkIn: {
          time: new Date(new Date().setHours(9, 0, 0, 0))
        },
        employmentType: user.employmentType,
        requiredWorkMinutes,
        shiftCompliance: 'Pending',
        status: 'Present',
        totalWorkHours: 0
      });

      // Past 5 days
      for (let i = 1; i <= 5; i++) {
        const pastDate = new Date();
        pastDate.setDate(pastDate.getDate() - i);
        pastDate.setHours(0, 0, 0, 0);

        attendanceRecords.push({
          user: user._id,
          date: pastDate,
          checkIn: {
            time: new Date(pastDate.getTime() + 9 * 60 * 60 * 1000)
          },
          checkOut: {
            time: new Date(pastDate.getTime() + 17 * 60 * 60 * 1000)
          },
          employmentType: user.employmentType,
          requiredWorkMinutes,
          status: 'Present',
          totalWorkHours: 480,
          shortfall: Math.max(0, requiredWorkMinutes - 480),
          overtime: Math.max(0, 480 - requiredWorkMinutes),
          shiftCompliance: 480 >= requiredWorkMinutes ? 'Completed' : 'Short'
        });
      }
    });
    
    await Attendance.insertMany(attendanceRecords);
    
    console.log('--- SUCCESS ---');
    console.log(`${createdUsers.length} Users created.`);
    console.log(`${attendanceRecords.length} Attendance records created.`);
    process.exit();
  } catch (err) {
    console.error('Seed Error:', err);
    process.exit(1);
  }
};

seedData();
