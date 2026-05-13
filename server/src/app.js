const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// Routes
const authRoutes = require('./modules/auth/routes/authRoutes');
const attendanceRoutes = require('./modules/attendance/routes/attendanceRoutes');
const employeeRoutes = require('./modules/employee/routes/employeeRoutes');
const noteRoutes = require('./modules/notes/routes/noteRoutes');
const profileRoutes = require('./modules/profile/routes/profileRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/profile', profileRoutes);

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'UP', message: 'Zenith Flow Tech ERP Server is running' });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Internal Server Error',
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

module.exports = app;
