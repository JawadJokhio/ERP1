const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
    content: {
        type: String,
        required: [true, 'Please provide note content'],
        maxlength: [500, 'Note cannot exceed 500 characters']
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    department: {
        type: String,
        required: true
    },
    isGlobal: {
        type: Boolean,
        default: false
    },
    targetUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    category: {
        type: String,
        enum: ['Note', 'Task'],
        default: 'Note'
    },
    type: {
        type: String,
        enum: ['Info', 'Warning', 'Success', 'Urgent'],
        default: 'Info'
    },
    dueDate: {
        type: Date,
        default: null
    },
    isCompleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Note', NoteSchema);
