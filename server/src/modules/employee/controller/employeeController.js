const User = require('../../auth/model/User');

const canAssignRole = (creatorRole, requestedRole) => {
    if (requestedRole === 'HR') return creatorRole === 'Executive';
    if (requestedRole === 'Executive') return creatorRole === 'Admin';
    if (creatorRole === 'Admin') return true;
    if (creatorRole === 'Executive') return ['Employee', 'Manager'].includes(requestedRole);
    if (creatorRole === 'HR') return ['Employee', 'Manager'].includes(requestedRole);
    if (creatorRole === 'Manager') return requestedRole === 'Employee';
    return false;
};

// @desc    Get all employees
// @route   GET /api/employee
// @access  Private/HR/Admin
const getAllEmployees = async (req, res, next) => {
    try {
        const { department, role, status, search } = req.query;
        let query = { isDeleted: false };

        if (req.user.role === 'Manager' || req.query.scope === 'team') {
            query.manager = req.user.id;
        }

        if (department) query.department = department;
        if (role) query.role = role;
        if (status) query.status = status;
        if (search) {
            query.$or = [
                { username: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { 'personalDetails.name': { $regex: search, $options: 'i' } }
            ];
        }

        const employees = await User.find(query)
            .select('-password')
            .populate('manager', 'username email role department designation');

        res.status(200).json({
            success: true,
            count: employees.length,
            data: employees
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Create new employee
// @route   POST /api/employee
// @access  Private/Admin/HR/Manager/Executive
const createEmployee = async (req, res, next) => {
    try {
        const { username, email, password, role, department, designation, employmentType, manager } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username, email, and password are required.'
            });
        }

        const requestedRole = role || 'Employee';
        const creatorRole = req.user.role;

        if (!canAssignRole(creatorRole, requestedRole)) {
            return res.status(403).json({
                success: false,
                message: `User role ${creatorRole} cannot create ${requestedRole} users.`
            });
        }

        const existingUser = await User.findOne({ $or: [{ username }, { email }] });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Username or email already exists.'
            });
        }

        const newEmployee = await User.create({
            username,
            email,
            password,
            role: requestedRole,
            department: department || 'Engineering',
            manager: creatorRole === 'Manager' ? req.user.id : manager || undefined,
            employmentType: employmentType || 'Full Time',
            designation: designation || 'Associate'
        });

        res.status(201).json({
            success: true,
            data: {
                id: newEmployee._id,
                username: newEmployee.username,
                email: newEmployee.email,
                role: newEmployee.role,
                department: newEmployee.department,
                manager: newEmployee.manager,
                employmentType: newEmployee.employmentType,
                designation: newEmployee.designation,
                joiningDate: newEmployee.joiningDate
            }
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Username or email already exists.'
            });
        }

        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map(e => e.message).join(', ');
            return res.status(400).json({
                success: false,
                message: messages
            });
        }

        next(err);
    }
};

// @desc    Get single employee
// @route   GET /api/employee/:id
// @access  Private
const getEmployeeById = async (req, res, next) => {
    try {
        const employee = await User.findById(req.params.id)
            .select('-password')
            .populate('manager', 'username email role department designation');

        if (!employee || employee.isDeleted) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        res.status(200).json({
            success: true,
            data: employee
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Update employee
// @route   PUT /api/employee/:id
// @access  Private/HR/Admin
const updateEmployee = async (req, res, next) => {
    try {
        let employee = await User.findById(req.params.id);

        if (!employee || employee.isDeleted) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        const isTeamMember = employee.manager?.toString() === req.user.id;
        const canManageEmployees = ['Admin', 'HR', 'Executive'].includes(req.user.role) || (req.user.role === 'Manager' && isTeamMember);

        if (!canManageEmployees && req.user.id !== req.params.id) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this profile'
            });
        }

        const requestedRole = req.body.role || employee.role;
        if (req.body.role && !canAssignRole(req.user.role, requestedRole)) {
            return res.status(403).json({
                success: false,
                message: `User role ${req.user.role} cannot assign ${requestedRole} role.`
            });
        }

        if (req.user.role === 'Manager' && req.body.manager && req.body.manager !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Managers cannot move employees to another team.'
            });
        }

        const updatePayload = { ...req.body };
        if (req.user.role === 'Manager') {
            updatePayload.role = 'Employee';
            updatePayload.manager = req.user.id;
        }

        employee = await User.findByIdAndUpdate(req.params.id, updatePayload, {
            new: true,
            runValidators: true
        }).select('-password').populate('manager', 'username email role department designation');

        res.status(200).json({
            success: true,
            data: employee
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Soft delete employee
// @route   DELETE /api/employee/:id
// @access  Private/Admin
const deleteEmployee = async (req, res, next) => {
    try {
        const employee = await User.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        employee.isDeleted = true;
        employee.status = 'deleted';
        await employee.save();

        res.status(200).json({
            success: true,
            message: 'Employee removed successfully'
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getAllEmployees,
    createEmployee,
    getEmployeeById,
    updateEmployee,
    deleteEmployee
};
