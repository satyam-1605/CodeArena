const mongoose = require('mongoose');

const contestSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true, validate: {
        validator: function(value) {
            return value > this.startTime;
        },
        message: 'End time must be after start time'
    }},
    capacity: { type: Number, default: 100, min: 2 },
    problems: [{ type: mongoose.Schema.Types.ObjectId, ref: 'problem' }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    participants: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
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

contestSchema.pre('save', function(next) {
    // Validate and filter participants
    if (!this.participants || this.participants.length === 0) {
        return next();
    }
    
    // Build set of participant user IDs with null-safety
    const participantUsers = [];
    for (const p of this.participants) {
        if (!p || !p.user) {
            return next(new Error('Participant user is required'));
        }
        participantUsers.push(p.user.toString());
    }
    
    const uniqueUsers = new Set(participantUsers);
    if (uniqueUsers.size !== participantUsers.length) {
        return next(new Error('Duplicate participants are not allowed'));
    }
    next();
});

// Add pre-update hooks to prevent duplicate participants via update operations
contestSchema.pre('findOneAndUpdate', function(next) {
    const updates = this.getUpdate();
    if (!updates) return next();
    
    const $push = updates.$push;
    if ($push && $push.participants) {
        const participant = $push.participants;
        if (!participant || !participant.user) {
            return next(new Error('Participant user is required'));
        }
    }
    next();
});

contestSchema.pre('updateOne', function(next) {
    const updates = this.getUpdate();
    if (!updates) return next();
    
    const $push = updates.$push;
    if ($push && $push.participants) {
        const participant = $push.participants;
        if (!participant || !participant.user) {
            return next(new Error('Participant user is required'));
        }
    }
    next();
});

module.exports = mongoose.model('Contest', contestSchema);
