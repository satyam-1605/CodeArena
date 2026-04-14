const mongoose = require('mongoose');

const gameRoomSchema = new mongoose.Schema({
    roomId: { type: String, required: true, unique: true },
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    problem: { type: mongoose.Schema.Types.ObjectId, ref: 'problem' },
    maxParticipants: { type: Number, default: 4, min: 2, max: 10 },
    timeLimit: { type: Number, default: 30 },
    participants: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
        status: {
            type: String,
            enum: ['Ready', 'Playing', 'Finished'],
            default: 'Ready'
        },
        code: { type: String, default: '' },
        language: { type: String, enum: ['javascript', 'c++', 'c', 'java', 'python', 'go', 'rust', 'typescript'], default: 'javascript' },
        testCasesPassed: { type: Number, default: 0 },
        testCasesTotal: { type: Number, default: 0 },
        runtime: { type: Number, default: 0 },
        memory: { type: Number, default: 0 },
        submittedAt: { type: Date }
    }],
    status: {
        type: String,
        enum: ['Waiting', 'Playing', 'Finished'],
        default: 'Waiting'
    },
    winner: { type: mongoose.Schema.Types.ObjectId, ref: 'user' },
    startedAt: { type: Date },
    finishedAt: { type: Date }
}, { timestamps: true });

gameRoomSchema.index({ status: 1 });

module.exports = mongoose.model('GameRoom', gameRoomSchema);
