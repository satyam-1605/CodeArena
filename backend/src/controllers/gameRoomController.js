const GameRoom = require('../models/GameRoom');
const Problem = require('../models/problem');
const User = require('../models/user');
const crypto = require('crypto');
const { getLanguageById, submitBatch, submitToken } = require('../utils/ProblemUtility');
const { getIO } = require('../services/socketService');

// GET / — list available rooms
exports.listRooms = async (req, res) => {
    try {
        const { status = 'Waiting', page = 1, limit = 10 } = req.query;

        const filter = {};
        if (status) filter.status = status;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [rooms, total] = await Promise.all([
            GameRoom.find(filter)
                .populate('host', 'firstName lastName username avatar')
                .populate('problem', 'title difficulty tags')
                .populate('participants.user', 'firstName lastName username avatar')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            GameRoom.countDocuments(filter)
        ]);

        res.status(200).json({
            rooms,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to list rooms: ' + err.message });
    }
};

// POST /create — create a new game room
exports.createRoom = async (req, res) => {
    try {
        const { problemId, maxParticipants, timeLimit } = req.body;

        if (!problemId) {
            return res.status(400).json({ error: 'problemId is required' });
        }

        const problem = await Problem.findById(problemId);
        if (!problem) return res.status(404).json({ error: 'Problem not found' });

        let roomId;
        let attempts = 0;
        const maxAttempts = 5;
        
        let newRoom = null;
        while (attempts < maxAttempts && !newRoom) {
            roomId = crypto.randomUUID().slice(0, 8);
            const room = new GameRoom({
                roomId,
                host: req.result._id,
                problem: problemId,
                maxParticipants: maxParticipants || 4,
                timeLimit: timeLimit || 30,
                participants: [{ user: req.result._id, status: 'Ready' }]
            });

            try {
                newRoom = await room.save();
            } catch (err) {
                if (err.code === 11000 && err.keyPattern?.roomId) {
                    attempts++;
                } else {
                    throw err;
                }
            }
        }
        
        if (!newRoom) {
            return res.status(500).json({ error: 'Failed to create room after maximum attempts' });
        }

        const populated = await GameRoom.findById(newRoom._id)
            .populate('host', 'firstName lastName username avatar')
            .populate('problem', 'title difficulty tags')
            .populate('participants.user', 'firstName lastName username avatar');

        res.status(201).json(populated);
    } catch (err) {
        res.status(500).json({ error: 'Failed to create room: ' + err.message });
    }
};

// POST /:roomId/join — join an existing room
exports.joinRoom = async (req, res) => {
    try {
        const { roomId } = req.params;
        const userId = req.result._id.toString();

        const room = await GameRoom.findOne({ roomId });
        if (!room) return res.status(404).json({ error: 'Room not found' });

        if (room.status !== 'Waiting') {
            return res.status(400).json({ error: 'Game has already started or finished' });
        }

        if (room.participants.length >= room.maxParticipants) {
            return res.status(400).json({ error: 'Room is full' });
        }

        if (room.participants.some(p => p.user.toString() === userId)) {
            return res.status(400).json({ error: 'Already in this room' });
        }

        room.participants.push({ user: req.result._id, status: 'Ready' });
        await room.save();

        const populated = await GameRoom.findById(room._id)
            .populate('host', 'firstName lastName username avatar')
            .populate('problem', 'title difficulty tags')
            .populate('participants.user', 'firstName lastName username avatar');

        // Notify room via socket
        try {
            const io = getIO();
            io.to(roomId).emit('room-update', {
                type: 'player-joined',
                room: populated
            });
        } catch (_) { /* socket not initialized yet */ }

        res.status(200).json(populated);
    } catch (err) {
        res.status(500).json({ error: 'Failed to join room: ' + err.message });
    }
};

// POST /:roomId/leave — leave a room
exports.leaveRoom = async (req, res) => {
    try {
        const { roomId } = req.params;
        const userId = req.result._id.toString();

        const room = await GameRoom.findOne({ roomId });
        if (!room) return res.status(404).json({ error: 'Room not found' });

        const idx = room.participants.findIndex(p => p.user.toString() === userId);
        if (idx === -1) {
            return res.status(400).json({ error: 'Not in this room' });
        }

        room.participants.splice(idx, 1);

        // If host leaves, assign new host or delete room
        if (room.host.toString() === userId) {
            if (room.participants.length > 0) {
                room.host = room.participants[0].user;
            } else {
                await GameRoom.findByIdAndDelete(room._id);

                try {
                    const io = getIO();
                    io.to(roomId).emit('room-update', { type: 'room-closed' });
                } catch (_) { }

                return res.status(200).json({ message: 'Room closed (no participants left)' });
            }
        }

        await room.save();

        const populated = await GameRoom.findById(room._id)
            .populate('host', 'firstName lastName username avatar')
            .populate('problem', 'title difficulty tags')
            .populate('participants.user', 'firstName lastName username avatar');

        try {
            const io = getIO();
            io.to(roomId).emit('room-update', {
                type: 'player-left',
                room: populated
            });
        } catch (_) { }

        res.status(200).json(populated);
    } catch (err) {
        res.status(500).json({ error: 'Failed to leave room: ' + err.message });
    }
};

// POST /:roomId/start — host starts the game
exports.startGame = async (req, res) => {
    try {
        const { roomId } = req.params;
        const userId = req.result._id.toString();

        const room = await GameRoom.findOne({ roomId });
        if (!room) return res.status(404).json({ error: 'Room not found' });

        if (room.host.toString() !== userId) {
            return res.status(403).json({ error: 'Only the host can start the game' });
        }

        if (room.status !== 'Waiting') {
            return res.status(400).json({ error: 'Game has already started or finished' });
        }

        if (room.participants.length < 2) {
            return res.status(400).json({ error: 'Need at least 2 participants to start' });
        }

        room.status = 'Playing';
        room.startedAt = new Date();

        for (const p of room.participants) {
            p.status = 'Playing';
        }

        await room.save();

        const populated = await GameRoom.findById(room._id)
            .populate('host', 'firstName lastName username avatar')
            .populate('problem', 'title difficulty tags description visibleTestCases startCode')
            .populate('participants.user', 'firstName lastName username avatar');

        try {
            const io = getIO();
            io.to(roomId).emit('game-start', {
                room: populated,
                startedAt: room.startedAt
            });
        } catch (_) { }

        res.status(200).json(populated);
    } catch (err) {
        res.status(500).json({ error: 'Failed to start game: ' + err.message });
    }
};

// POST /:roomId/submit — submit code during game
exports.submitCode = async (req, res) => {
    try {
        const { roomId } = req.params;
        let { code, language } = req.body;
        const userId = req.result._id.toString();

        if (!code || !language) {
            return res.status(400).json({ error: 'Code and language are required' });
        }

        const room = await GameRoom.findOne({ roomId }).populate('problem');
        if (!room) return res.status(404).json({ error: 'Room not found' });

        if (room.status !== 'Playing') {
            return res.status(400).json({ error: 'Game is not in progress' });
        }

        const participant = room.participants.find(p => p.user.toString() === userId);
        if (!participant) {
            return res.status(403).json({ error: 'You are not in this room' });
        }

        if (participant.status === 'Finished') {
            return res.status(400).json({ error: 'You have already submitted' });
        }

        if (language === 'cpp') language = 'c++';
        const languageId = getLanguageById(language);
        const problem = room.problem;

        const submissions = problem.hiddenTestCases.map(tc => ({
            source_code: code,
            language_id: languageId,
            stdin: tc.input,
            expected_output: tc.output
        }));

        const submitResult = await submitBatch(submissions);
        const resultTokens = submitResult.map(v => v.token);
        const testResults = await submitToken(resultTokens);

        let testCasesPassed = 0;
        let runtime = 0;
        let memory = 0;
        let accepted = true;

        for (const test of testResults) {
            // Parse time safely
            const t = Number(test.time);
            const safeTime = Number.isFinite(t) ? t : 0;
            
            // Parse memory safely
            const m = Number(test.memory);
            const safeMemory = Number.isFinite(m) ? m : 0;
            
            if (test.status_id === 3) {
                testCasesPassed++;
                runtime += safeTime;
                memory = Math.max(memory, safeMemory);
            } else {
                accepted = false;
            }
        }

        participant.code = code;
        participant.language = language;
        participant.testCasesPassed = testCasesPassed;
        participant.testCasesTotal = problem.hiddenTestCases.length;
        participant.runtime = runtime;
        participant.memory = memory;
        participant.submittedAt = new Date();

        if (accepted) {
            participant.status = 'Finished';
        }

        // Check if this player is the first to solve — they win
        if (accepted && !room.winner) {
            room.winner = req.result._id;
            room.status = 'Finished';
            room.finishedAt = new Date();

            // Update user game stats
            await User.findByIdAndUpdate(userId, {
                $inc: { 'stats.gameStats.wins': 1, 'stats.gameStats.played': 1 }
            });

            // Increment played for all participants who submitted
            const submittedIds = room.participants
                .filter(p => p.submittedAt)
                .map(p => p.user);
            if (submittedIds.length > 0) {
                await User.updateMany(
                    { _id: { $in: submittedIds } },
                    { $inc: { 'stats.gameStats.played': 1 } }
                );
            }
        }

        await room.save();

        // Notify room via socket
        try {
            const io = getIO();
            io.to(roomId).emit('player-submitted', {
                userId,
                testCasesPassed,
                testCasesTotal: problem.hiddenTestCases.length,
                accepted
            });

            if (room.status === 'Finished') {
                const populated = await GameRoom.findById(room._id)
                    .populate('winner', 'firstName lastName username avatar')
                    .populate('participants.user', 'firstName lastName username avatar');
                io.to(roomId).emit('game-end', {
                    winner: populated.winner,
                    room: populated
                });
            }
        } catch (_) { }

        res.status(200).json({
            accepted,
            testCasesPassed,
            testCasesTotal: problem.hiddenTestCases.length,
            runtime,
            memory,
            isWinner: accepted && room.winner?.toString() === userId
        });
    } catch (err) {
        res.status(500).json({ error: 'Submission failed: ' + err.message });
    }
};

// GET /:roomId — get room status
exports.getRoomStatus = async (req, res) => {
    try {
        const { roomId } = req.params;

        const room = await GameRoom.findOne({ roomId })
            .populate('host', 'firstName lastName username avatar')
            .populate('problem', 'title difficulty tags description visibleTestCases startCode')
            .populate('participants.user', 'firstName lastName username avatar')
            .populate('winner', 'firstName lastName username avatar');

        if (!room) return res.status(404).json({ error: 'Room not found' });

        // Check if game timed out
        if (room.status === 'Playing' && room.startedAt && room.timeLimit) {
            const elapsed = (Date.now() - room.startedAt.getTime()) / 1000 / 60;
            if (elapsed >= room.timeLimit) {
                room.status = 'Finished';
                room.finishedAt = new Date();

                // Determine winner by most test cases passed, then fastest runtime
                if (!room.winner) {
                    const best = room.participants
                        .filter(p => p.testCasesPassed > 0)
                        .sort((a, b) => {
                            if (b.testCasesPassed !== a.testCasesPassed) return b.testCasesPassed - a.testCasesPassed;
                            return a.runtime - b.runtime;
                        })[0];

                    if (best) {
                        room.winner = best.user;
                    }
                }

                // Update user stats for only those who submitted
                const submittedParticipantIds = room.participants
                    .filter(p => p.submittedAt)
                    .map(p => p.user);
                if (submittedParticipantIds.length > 0) {
                    await User.updateMany(
                        { _id: { $in: submittedParticipantIds } },
                        { $inc: { 'stats.gameStats.played': 1 } }
                    );
                }
                
                // Increment wins for the winner
                if (room.winner) {
                    await User.findByIdAndUpdate(room.winner, {
                        $inc: { 'stats.gameStats.wins': 1 }
                    });
                }

                await room.save();
                
                // Emit socket event for game end
                try {
                    const io = getIO();
                    const populated = await GameRoom.findById(room._id)
                        .populate('winner', 'firstName lastName username avatar')
                        .populate('participants.user', 'firstName lastName username avatar');
                    io.to(roomId).emit('game-end', {
                        winner: populated.winner,
                        room: populated,
                        reason: 'timeout'
                    });
                } catch (_) { }
            }
        }

        res.status(200).json(room);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get room: ' + err.message });
    }
};

// DELETE /:roomId — close/delete room (host only)
exports.deleteRoom = async (req, res) => {
    try {
        const { roomId } = req.params;
        const userId = req.result._id.toString();

        const room = await GameRoom.findOne({ roomId });
        if (!room) return res.status(404).json({ error: 'Room not found' });

        if (room.host.toString() !== userId) {
            return res.status(403).json({ error: 'Only the host can delete the room' });
        }

        if (room.status === 'Playing') {
            return res.status(400).json({ error: 'Cannot delete a room while game is in progress' });
        }

        await GameRoom.findByIdAndDelete(room._id);

        try {
            const io = getIO();
            io.to(roomId).emit('room-update', { type: 'room-closed' });
        } catch (_) { }

        res.status(200).json({ message: 'Room deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete room: ' + err.message });
    }
};
