const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const ExperienceSchema = new mongoose.Schema({
    organization: String,
    title: String,
    yearsOfExperience: Number
});

const EducationSchema = new mongoose.Schema({
    recentEducation: String,
    certifications: [String]
});

const EmergencyContactSchema = new mongoose.Schema({
    name: String,
    relation: String,
    contact: String
});

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, 'Please write user name.'],
        unique: true,
        maxlength: [25, 'Username cannot exceed 25 characters'],
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Please provide an email.'],
        unique: true,
        maxlength: [60, 'Email cannot exceed 60 characters'],
        match: [
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 
            'Please provide a valid email address.'
        ]
    },
    password: {
        type: String,
        required: [true, 'Please provide a password.'],
        minlength: [8, 'Password must be at least 8 characters'],
        maxlength: [25, 'Password cannot exceed 25 characters'],
        select: false
    },
    role: {
        type: String,
        enum: ['Employee', 'Manager', 'HR', 'Finance Manager', 'Executive', 'Admin'],
        default: 'Employee'
    },
    status: {
        type: String,
        enum: ['active', 'deleted', 'suspended'],
        default: 'active'
    },
    department: {
        type: String,
        enum: ['Engineering', 'HR', 'Finance', 'Marketing', 'Operations', 'Executive'],
        default: 'Engineering'
    },
    manager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    employmentType: {
        type: String,
        enum: ['Full Time', 'Part Time'],
        default: 'Full Time'
    },
    designation: String,
    joiningDate: {
        type: Date,
        default: Date.now
    },
    personalDetails: {
        name: String,
        fatherName: String,
        address: String,
        contact: String,
        maritalStatus: {
            type: String,
            enum: ['Single', 'Married', 'Divorced', 'Widowed']
        },
        religion: String,
        cnic: String
    },
    experiences: [ExperienceSchema],
    education: EducationSchema,
    emergencyContact: EmergencyContactSchema,
    reference: {
        name: String,
        contact: String
    },
    otp: {
        code: String,
        expiresAt: Date,
        attempts: {
            type: Number,
            default: 0
        },
        lastRequestedAt: Date
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    profileCompleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

// Password Hashing
UserSchema.pre('save', async function () {
    if (!this.isModified('password')) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Match Password
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);
