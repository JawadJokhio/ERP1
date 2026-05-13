const Note = require('../model/Note');

const getNotes = async (req, res, next) => {
    try {
        const notes = await Note.find({
            $or: [
                { isGlobal: true },
                { department: req.user.department, targetUser: null }, // Dept-wide notes
                { targetUser: req.user.id } // Personal notes or tasks
            ]
        })
        .sort('-createdAt')
        .populate('author', 'username role')
        .populate('targetUser', 'username');

        res.status(200).json({
            success: true,
            count: notes.length,
            data: notes
        });
    } catch (err) {
        next(err);
    }
};

// @desc    Create a note or task
// @route   POST /api/notes
// @access  Private (Manager/Admin/HR/Executive)
const createNote = async (req, res, next) => {
    try {
        const { content, targetUser, category, type, dueDate } = req.body;

        const note = await Note.create({
            content,
            targetUser: targetUser || null,
            category: category || 'Note',
            type: type || 'Info',
            dueDate: dueDate || null,
            author: req.user.id,
            department: req.user.department,
            isGlobal: (req.user.role === 'Executive' || req.user.role === 'Admin') && req.body.isGlobal
        });

        res.status(201).json({
            success: true,
            data: note
        });
    } catch (err) {
        next(err);
    }
};

module.exports = {
    getNotes,
    createNote
};
