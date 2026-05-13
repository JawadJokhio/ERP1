const express = require('express');
const router = express.Router();
const { getNotes, createNote } = require('../controller/noteController');
const { protect, authorize } = require('../../../core/middleware/authMiddleware');

router.use(protect);

router.get('/', getNotes);
router.post('/', authorize('Admin', 'HR', 'Manager', 'Executive'), createNote);

module.exports = router;
