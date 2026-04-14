const mongoose = require('mongoose');

const contestSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    capacity: { type: Number, default: 100, min: 2 },
    problems: [{ type: mongoose.Schema.Types.ObjectId, ref: 'problem' }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    participants: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        score: { type: Number, default: 0 },
        solvedProblems: [{ type: mongoose.Schema.Types.ObjectId, ref: 'problem' }],
        finishTime: { type: Date }
    }],
    status: {
        type: String,
        enum: ['Upcoming', 'Ongoing', 'Finished'],
        default: 'Upcoming'
    }
}, { timestamps: true });

contestSchema.index({ status: 1, startTime: 1 });
contestSchema.index({ 'participants.user': 1 });

module.exports = mongoose.model('Contest', contestSchema);
