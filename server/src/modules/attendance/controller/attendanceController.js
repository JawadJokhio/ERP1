const Attendance = require('../model/Attendance');
const { getIO } = require('../../../core/utils/socket');

const SHIFT_REQUIREMENTS = {
    'Full Time': 540,
    'Part Time': 240
};

const getActiveBreak = (attendance) => attendance?.breaks?.find(b => !b.endTime);

const getEmploymentType = (user) => user?.employmentType || 'Full Time';

const getRequiredWorkMinutes = (employmentType) => SHIFT_REQUIREMENTS[employmentType] || SHIFT_REQUIREMENTS['Full Time'];

const calculateTotals = (attendance, asOf = new Date()) => {
    const employmentType = attendance?.employmentType || 'Full Time';
    const requiredWorkMinutes = attendance?.requiredWorkMinutes || getRequiredWorkMinutes(employmentType);

    if (!attendance?.checkIn?.time) {
        return {
            currentWorkMinutes: 0,
            currentBreakMinutes: 0,
            requiredWorkMinutes,
            remainingRequiredMinutes: requiredWorkMinutes,
            shortfall: requiredWorkMinutes,
            overtime: 0,
            isOnBreak: false
        };
    }

    const checkInTime = new Date(attendance.checkIn.time);
    const checkOutTime = attendance.checkOut?.time ? new Date(attendance.checkOut.time) : asOf;
    const breakMs = attendance.breaks.reduce((total, currentBreak) => {
        if (!currentBreak.startTime) return total;
        const breakStart = new Date(currentBreak.startTime);
        const breakEnd = currentBreak.endTime ? new Date(currentBreak.endTime) : asOf;
        return total + Math.max(0, breakEnd - breakStart);
    }, 0);
    const totalMs = Math.max(0, checkOutTime - checkInTime);
    const workMs = Math.max(0, totalMs - breakMs);

    return {
        currentWorkMinutes: Math.floor(workMs / 60000),
        currentBreakMinutes: Math.floor(breakMs / 60000),
        requiredWorkMinutes,
        remainingRequiredMinutes: Math.max(0, requiredWorkMinutes - Math.floor(workMs / 60000)),
        shortfall: Math.max(0, requiredWorkMinutes - Math.floor(workMs / 60000)),
        overtime: Math.max(0, Math.floor(workMs / 60000) - requiredWorkMinutes),
        isOnBreak: Boolean(getActiveBreak(attendance))
    };
};

const formatAttendanceResponse = (attendance) => {
    if (!attendance) return null;

    return {
        ...attendance.toObject(),
        ...calculateTotals(attendance)
    };
};

// @desc    Check-in
// @route   POST /api/attendance/check-in
// @access  Private
const checkIn = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const today = new Date().setHours(0, 0, 0, 0);

        // Check if already checked in today
        let attendance = await Attendance.findOne({ user: userId, date: today });

        if (attendance) {
            return res.status(400).json({
                success: false,
                message: 'Already checked in for today.'
            });
        }

        const now = new Date();
        const checkInTime = now;
        const employmentType = getEmploymentType(req.user);
        const requiredWorkMinutes = getRequiredWorkMinutes(employmentType);
        
        // Logic for being late (e.g., after 9:00 AM)
        const lateTime = new Date(today).setHours(9, 15, 0, 0);
        const isLate = now > lateTime;

        attendance = await Attendance.create({
            user: userId,
            date: today,
            checkIn: {
                time: checkInTime,
                isLate
            },
            employmentType,
            requiredWorkMinutes,
            status: isLate ? 'Late' : 'Present'
        });

        // Emit socket event
        getIO().emit('attendanceUpdate', {
            type: 'CHECK_IN',
            user: req.user.username,
            time: checkInTime,
            status: attendance.status
        });

        res.status(201).json({
            success: true,
            data: formatAttendanceResponse(attendance)
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Check-out
// @route   POST /api/attendance/check-out
// @access  Private
const checkOut = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const today = new Date().setHours(0, 0, 0, 0);

        let attendance = await Attendance.findOne({ user: userId, date: today });

        if (!attendance) {
            return res.status(404).json({
                success: false,
                message: 'No check-in record found for today.'
            });
        }

        if (attendance.checkOut.time) {
            return res.status(400).json({
                success: false,
                message: 'Already checked out for today.'
            });
        }

        if (getActiveBreak(attendance)) {
            return res.status(400).json({
                success: false,
                message: 'End your active break before checking out.'
            });
        }

        const now = new Date();
        attendance.employmentType = attendance.employmentType || getEmploymentType(req.user);
        attendance.requiredWorkMinutes = attendance.requiredWorkMinutes || getRequiredWorkMinutes(attendance.employmentType);
        attendance.checkOut.time = now;

        const totals = calculateTotals(attendance, now);
        if (totals.currentWorkMinutes < totals.requiredWorkMinutes) {
            attendance.checkOut.time = undefined;
            const requiredHours = totals.requiredWorkMinutes / 60;
            return res.status(400).json({
                success: false,
                message: `${attendance.employmentType} employees must complete at least ${requiredHours} hours before check out. Remaining: ${totals.remainingRequiredMinutes} minutes.`
            });
        }

        attendance.totalWorkHours = totals.currentWorkMinutes;
        attendance.totalBreakDuration = totals.currentBreakMinutes;
        attendance.shortfall = totals.shortfall;
        attendance.shiftCompliance = totals.shortfall > 0 ? 'Short' : 'Completed';

        attendance.overtime = totals.overtime;

        await attendance.save();

        // Emit socket event
        getIO().emit('attendanceUpdate', {
            type: 'CHECK_OUT',
            user: req.user.username,
            time: now,
            workHours: attendance.totalWorkHours
        });

        res.status(200).json({
            success: true,
            data: formatAttendanceResponse(attendance)
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Start Break
// @route   POST /api/attendance/break/start
// @access  Private
const startBreak = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const today = new Date().setHours(0, 0, 0, 0);

        let attendance = await Attendance.findOne({ user: userId, date: today });

        if (!attendance || !attendance.checkIn.time) {
            return res.status(400).json({
                success: false,
                message: 'Must check-in before taking a break.'
            });
        }

        // Check if already on a break
        const activeBreak = attendance.breaks.find(b => !b.endTime);
        if (activeBreak) {
            return res.status(400).json({
                success: false,
                message: 'Already on a break.'
            });
        }

        attendance.breaks.push({ startTime: new Date() });
        attendance.employmentType = attendance.employmentType || getEmploymentType(req.user);
        attendance.requiredWorkMinutes = attendance.requiredWorkMinutes || getRequiredWorkMinutes(attendance.employmentType);
        await attendance.save();

        res.status(200).json({
            success: true,
            message: 'Break started.',
            data: formatAttendanceResponse(attendance)
        });
    } catch (err) {
        next(err);
    }
};

// @desc    End Break
// @route   POST /api/attendance/break/end
// @access  Private
const endBreak = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const today = new Date().setHours(0, 0, 0, 0);

        let attendance = await Attendance.findOne({ user: userId, date: today });

        if (!attendance || !attendance.checkIn.time) {
            return res.status(400).json({
                success: false,
                message: 'No active check-in found.'
            });
        }

        const activeBreak = attendance?.breaks.find(b => !b.endTime);
        if (!activeBreak) {
            return res.status(400).json({
                success: false,
                message: 'No active break found.'
            });
        }

        const now = new Date();
        activeBreak.endTime = now;
        activeBreak.duration = Math.floor((now - activeBreak.startTime) / 60000);
        attendance.employmentType = attendance.employmentType || getEmploymentType(req.user);
        attendance.requiredWorkMinutes = attendance.requiredWorkMinutes || getRequiredWorkMinutes(attendance.employmentType);
        const totals = calculateTotals(attendance, now);
        attendance.totalBreakDuration = totals.currentBreakMinutes;
        attendance.totalWorkHours = totals.currentWorkMinutes;
        attendance.shortfall = totals.shortfall;

        await attendance.save();

        res.status(200).json({
            success: true,
            message: 'Break ended.',
            data: formatAttendanceResponse(attendance)
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Get Today's Attendance Status
// @route   GET /api/attendance/today
// @access  Private
const getTodayStatus = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const today = new Date().setHours(0, 0, 0, 0);

        const attendance = await Attendance.findOne({ user: userId, date: today });

        res.status(200).json({
            success: true,
            data: formatAttendanceResponse(attendance)
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Get Attendance Stats for Dashboard
// @route   GET /api/attendance/stats
// @access  Private
const getStats = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const today = new Date().setHours(0, 0, 0, 0);
        const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

        // Get monthly attendance
        const monthlyAttendance = await Attendance.find({
            user: userId,
            date: { $gte: startOfMonth }
        });

        const totalWorkHours = monthlyAttendance.reduce((acc, curr) => acc + (curr.totalWorkHours || 0), 0);
        const totalDays = monthlyAttendance.length;
        const lateDays = monthlyAttendance.filter(a => a.status === 'Late').length;

        // Get total team presence (for mock/demo purpose)
        const teamPresence = await Attendance.countDocuments({ date: today });

        res.status(200).json({
            success: true,
            data: {
                monthlyWorkHours: Math.floor(totalWorkHours / 60),
                totalDays,
                lateDays,
                teamPresence: teamPresence,
                pendingLeaves: 0
            }
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    checkIn,
    checkOut,
    startBreak,
    endBreak,
    getTodayStatus,
    getStats
};
