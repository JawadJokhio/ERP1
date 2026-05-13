const User = require('../model/User');
const { generateToken, generateRefreshToken } = require('../../../core/utils/jwtUtils');

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
    try {
        const { username, password } = req.body;

        // Check for user
        const user = await User.findOne({ 
            $or: [{ username: username }, { email: username }] 
        }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User does not exist.'
            });
        }

        // Check if password matches
        const isMatch = await user.matchPassword(password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Generate tokens
        const accessToken = generateToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        res.status(200).json({
            success: true,
            accessToken,
            refreshToken,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                employmentType: user.employmentType,
                profileCompleted: user.profileCompleted
            }
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Forgot Password - Request OTP
// @route   POST /api/auth/forgot-password
// @access  Public
const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Email does not exist.'
            });
        }

        // Rate limit OTP requests (Simplified for now)
        const now = new Date();
        if (user.otp.lastRequestedAt && (now - user.otp.lastRequestedAt < 60000)) {
             return res.status(429).json({
                success: false,
                message: 'Please wait 60 seconds before requesting another OTP.'
            });
        }

        // Generate 6-digit OTP
        const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        
        user.otp.code = otpCode;
        user.otp.expiresAt = new Date(Date.now() + 60000); // 1 minute expiry
        user.otp.lastRequestedAt = now;
        user.otp.attempts = 0;

        await user.save();

        // In a real app, send email here. For now, return in response for testing.
        res.status(200).json({
            success: true,
            message: 'OTP has been sent to your email. Please check inbox and spam folder.',
            otp: process.env.NODE_ENV === 'development' ? otpCode : undefined
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOTP = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
             return res.status(404).json({ success: false, message: 'User not found.' });
        }

        // Check max attempts
        if (user.otp.attempts >= 5) {
            return res.status(429).json({
                success: false,
                message: 'Too many failed attempts. Please request a new OTP.'
            });
        }

        if (user.otp.code !== otp || user.otp.expiresAt < Date.now()) {
            user.otp.attempts += 1;
            await user.save();
            
            return res.status(400).json({
                success: false,
                message: 'Wrong OTP or expired.'
            });
        }

        // Success - OTP verified, set verified flag
        user.otp.verified = true;
        user.otp.attempts = 0; // Reset attempts on success
        await user.save();

        res.status(200).json({
            success: true,
            message: 'OTP verified successfully.'
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
const resetPassword = async (req, res, next) => {
    try {
        const { email, otp, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        // Verify OTP
        if (!user.otp.verified || user.otp.code !== otp || user.otp.expiresAt < Date.now()) {
            return res.status(400).json({
                success: false,
                message: 'Invalid or unverified OTP.'
            });
        }

        // Update password (pre-save middleware will hash it)
        user.password = password;
        
        // Clear OTP
        user.otp.code = undefined;
        user.otp.expiresAt = undefined;
        user.otp.verified = undefined;
        user.otp.attempts = 0;

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Password updated successfully. You can now login.'
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    login,
    forgotPassword,
    verifyOTP,
    resetPassword
};
