const mongoose = require('mongoose');

const interviewSessionSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    difficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard'],
        required: true
    },
    topic: {
        type: String,
        enum: ['arrays', 'strings', 'linkedList', 'trees', 'graphs', 'dp', 'sorting', 'searching', 'backtracking', 'system-design', 'general'],
        default: 'general'
    },
    status: {
        type: String,
        enum: ['active', 'completed'],
        default: 'active'
    },
    questions: [{
        questionText: { type: String, required: true },
        expectedAnswer: String
    }],
    answers: [{
        questionId: { type: mongoose.Schema.Types.ObjectId },
        userAnswer: String,
        score: Number,
        feedback: String
    }],
    overallScore: { type: Number, default: 0 },
    summary: { type: String },
    completedAt: { type: Date }
}, { timestamps: true });

interviewSessionSchema.index({ user: 1, status: 1 });
interviewSessionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('InterviewSession', interviewSessionSchema);
