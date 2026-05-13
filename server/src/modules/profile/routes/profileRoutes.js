const express = require('express');
const router = express.Router();
const {
    getMyProfile,
    submitInitialProfile,
    requestProfileUpdate,
    getProfileRequests,
    reviewProfileRequest
} = require('../controller/profileController');
const { protect, authorize } = require('../../../core/middleware/authMiddleware');

router.use(protect);

router.get('/me', getMyProfile);
router.put('/me/initial', submitInitialProfile);
router.post('/requests', requestProfileUpdate);
router.get('/requests', authorize('Admin', 'HR', 'Executive'), getProfileRequests);
router.patch('/requests/:id', authorize('Admin', 'HR', 'Executive'), reviewProfileRequest);

module.exports = router;
