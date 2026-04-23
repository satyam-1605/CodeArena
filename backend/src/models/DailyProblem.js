const mongoose = require('mongoose');

const dailyProblemSchema = new mongoose.Schema({
    date: {
        type: String, // Format: YYYY-MM-DD
        required: true,
        unique: true,
        index: true
    },
    problem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'problem',
        required: true
    },
    bonusPoints: {
        type: Number,
        default: 50
    },
    solvedBy: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        solvedAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

module.exports = mongoose.model('DailyProblem', dailyProblemSchema);
