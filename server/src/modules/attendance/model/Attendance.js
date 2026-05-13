const mongoose = require('mongoose');

const BreakSchema = new mongoose.Schema({
    startTime: {
        type: Date,
        required: true
    },
    endTime: {
        type: Date
    },
    duration: {
        type: Number, // In minutes
        default: 0
    }
});

const AttendanceSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    checkIn: {
        time: Date,
        location: String,
        isLate: {
            type: Boolean,
            default: false
        }
    },
    checkOut: {
        time: Date,
        location: String
    },
    breaks: [BreakSchema],
    employmentType: {
        type: String,
        enum: ['Full Time', 'Part Time'],
        default: 'Full Time'
    },
    requiredWorkMinutes: {
        type: Number,
        default: 540
    },
    totalWorkHours: {
        type: Number, // In minutes
        default: 0
    },
    totalBreakDuration: {
        type: Number, // In minutes
        default: 0
    },
    overtime: {
        type: Number, // In minutes
        default: 0
    },
    shortfall: {
        type: Number, // In minutes
        default: 0
    },
    shiftCompliance: {
        type: String,
        enum: ['Pending', 'Completed', 'Short'],
        default: 'Pending'
    },
    status: {
        type: String,
        enum: ['Present', 'Late', 'Absent', 'Half Day', 'On Leave'],
        default: 'Present'
    },
    remarks: String
}, {
    timestamps: true
});

// Composite index for user and date to ensure one record per user per day
AttendanceSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
