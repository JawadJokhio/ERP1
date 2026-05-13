const User = require('../../auth/model/User');
const ProfileUpdateRequest = require('../model/ProfileUpdateRequest');

const PROFILE_FIELDS = [
    'personalDetails',
    'experiences',
    'education',
    'emergencyContact',
    'reference'
];

const pickProfileFields = (body) => PROFILE_FIELDS.reduce((payload, field) => {
    if (body[field] !== undefined) payload[field] = body[field];
    return payload;
}, {});

const getMyProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id)
            .select('-password')
            .populate('manager', 'username email role department designation');

        res.status(200).json({ success: true, data: user });
    } catch (err) {
        next(err);
    }
};

const submitInitialProfile = async (req, res, next) => {
    try {
        const payload = pickProfileFields(req.body);

        if (req.user.profileCompleted) {
            return res.status(400).json({
                success: false,
                message: 'Profile is already completed. Submit an update request for changes.'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { ...payload, profileCompleted: true },
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({ success: true, data: user });
    } catch (err) {
        next(err);
    }
};

const requestProfileUpdate = async (req, res, next) => {
    try {
        const changes = pickProfileFields(req.body);

        if (Object.keys(changes).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No profile changes were provided.'
            });
        }

        const request = await ProfileUpdateRequest.create({
            user: req.user.id,
            requestedBy: req.user.id,
            changes
        });

        res.status(201).json({ success: true, data: request });
    } catch (err) {
        next(err);
    }
};

const getProfileRequests = async (req, res, next) => {
    try {
        const requests = await ProfileUpdateRequest.find({ status: 'Pending' })
            .populate('user', 'username email role department designation manager')
            .populate('requestedBy', 'username email role')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: requests.length, data: requests });
    } catch (err) {
        next(err);
    }
};

const reviewProfileRequest = async (req, res, next) => {
    try {
        const { status, remarks } = req.body;

        if (!['Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be Approved or Rejected.'
            });
        }

        const request = await ProfileUpdateRequest.findById(req.params.id);
        if (!request || request.status !== 'Pending') {
            return res.status(404).json({
                success: false,
                message: 'Pending profile request not found.'
            });
        }

        if (status === 'Approved') {
            await User.findByIdAndUpdate(request.user, request.changes, {
                runValidators: true
            });
        }

        request.status = status;
        request.reviewedBy = req.user.id;
        request.reviewedAt = new Date();
        request.remarks = remarks;
        await request.save();

        res.status(200).json({ success: true, data: request });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getMyProfile,
    submitInitialProfile,
    requestProfileUpdate,
    getProfileRequests,
    reviewProfileRequest
};
