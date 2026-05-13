const express = require('express');
const router = express.Router();
const { checkIn, checkOut, startBreak, endBreak, getTodayStatus, getStats } = require('../controller/attendanceController');
const { protect } = require('../../../core/middleware/authMiddleware');

router.use(protect); // All attendance routes protected

router.get('/today', getTodayStatus);
router.get('/stats', getStats);
router.post('/check-in', checkIn);
router.post('/check-out', checkOut);
router.post('/break/start', startBreak);
router.post('/break/end', endBreak);

module.exports = router;
