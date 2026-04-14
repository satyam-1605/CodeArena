const Contest = require('../models/Contest');
const Problem = require('../models/problem');
const Submission = require('../models/submission');
const User = require('../models/user');
const { getLanguageById, submitBatch, submitToken } = require('../utils/ProblemUtility');

// Auto-update contest statuses based on current time
const syncContestStatuses = async () => {
    const now = new Date();
    await Contest.updateMany(
        { status: 'Upcoming', startTime: { $lte: now } },
        { $set: { status: 'Ongoing' } }
    );
    await Contest.updateMany(
        { status: 'Ongoing', endTime: { $lte: now } },
        { $set: { status: 'Finished' } }
    );
};

// GET / — list contests with filtering and pagination
exports.getContests = async (req, res) => {
    try {
        await syncContestStatuses();

        const { status, page = 1, limit = 10 } = req.query;
        const filter = {};
        if (status) filter.status = status;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [contests, total] = await Promise.all([
            Contest.find(filter)
                .populate('problems', 'title difficulty tags')
                .populate('createdBy', 'firstName lastName username avatar')
                .populate('participants.user', 'firstName lastName username avatar')
                .sort({ startTime: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Contest.countDocuments(filter)
        ]);

        res.status(200).json({
            contests,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch contests: ' + err.message });
    }
};

// GET /:id — get single contest
exports.getContestById = async (req, res) => {
    try {
        const contest = await Contest.findById(req.params.id)
            .populate('problems', 'title difficulty tags description')
            .populate('createdBy', 'firstName lastName username avatar')
            .populate('participants.user', 'firstName lastName username avatar');

        if (!contest) return res.status(404).json({ error: 'Contest not found' });

        // Sync status for this contest
        const now = new Date();
        if (contest.status === 'Upcoming' && contest.startTime <= now) {
            contest.status = 'Ongoing';
            await contest.save();
        }
        if (contest.status === 'Ongoing' && contest.endTime <= now) {
            contest.status = 'Finished';
            await contest.save();
        }

        res.status(200).json(contest);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch contest: ' + err.message });
    }
};

// POST / — create contest (admin)
exports.createContest = async (req, res) => {
    try {
        const { title, description, startTime, endTime, capacity, problems } = req.body;

        if (!title || !description || !startTime || !endTime) {
            return res.status(400).json({ error: 'Title, description, startTime, and endTime are required' });
        }

        const start = new Date(startTime);
        const end = new Date(endTime);

        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({ error: 'Invalid date format for startTime or endTime' });
        }
        if (start >= end) {
            return res.status(400).json({ error: 'Start time must be before end time' });
        }
        if (start <= new Date()) {
            return res.status(400).json({ error: 'Start time must be in the future' });
        }

        // Validate problem IDs
        if (problems && problems.length > 0) {
            const existingProblems = await Problem.find({ _id: { $in: problems } });
            if (existingProblems.length !== problems.length) {
                return res.status(400).json({ error: 'One or more problem IDs are invalid' });
            }
        }

        const contest = new Contest({
            title,
            description,
            startTime: start,
            endTime: end,
            capacity: capacity || 100,
            problems: problems || [],
            createdBy: req.result._id
        });

        await contest.save();
        res.status(201).json(contest);
    } catch (err) {
        res.status(500).json({ error: 'Failed to create contest: ' + err.message });
    }
};

// PUT /:id — update contest (admin, only Upcoming)
exports.updateContest = async (req, res) => {
    try {
        const contest = await Contest.findById(req.params.id);
        if (!contest) return res.status(404).json({ error: 'Contest not found' });

        if (contest.status !== 'Upcoming') {
            return res.status(400).json({ error: 'Can only update contests that have not started yet' });
        }

        const allowedFields = ['title', 'description', 'startTime', 'endTime', 'capacity', 'problems'];
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                contest[field] = req.body[field];
            }
        }

        if (new Date(contest.startTime) >= new Date(contest.endTime)) {
            return res.status(400).json({ error: 'Start time must be before end time' });
        }

        if (new Date(contest.startTime) <= new Date()) {
            return res.status(400).json({ error: 'Start time must be in the future' });
        }

        if (req.body.problems && req.body.problems.length > 0) {
            const existingProblems = await Problem.find({ _id: { $in: req.body.problems } });
            if (existingProblems.length !== req.body.problems.length) {
                return res.status(400).json({ error: 'One or more problem IDs are invalid' });
            }
        }

        await contest.save();
        res.status(200).json(contest);
    } catch (err) {
        res.status(500).json({ error: 'Failed to update contest: ' + err.message });
    }
};

// DELETE /:id — delete contest (admin, only Upcoming)
exports.deleteContest = async (req, res) => {
    try {
        const contest = await Contest.findById(req.params.id);
        if (!contest) return res.status(404).json({ error: 'Contest not found' });

        if (contest.status !== 'Upcoming') {
            return res.status(400).json({ error: 'Can only delete contests that have not started yet' });
        }

        await Contest.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Contest deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete contest: ' + err.message });
    }
};

// POST /:id/register — register for contest
exports.registerContest = async (req, res) => {
    try {
        const contest = await Contest.findById(req.params.id);
        if (!contest) return res.status(404).json({ error: 'Contest not found' });

        if (contest.status === 'Finished') {
            return res.status(400).json({ error: 'Contest has already ended' });
        }
        
        // Use atomic findOneAndUpdate with proper ObjectId comparison
        const result = await Contest.findOneAndUpdate(
            {
                _id: req.params.id,
                'participants.user': { $ne: req.result._id },
                $expr: { $lt: [{ $size: '$participants' }, '$capacity'] }
            },
            {
                $push: { participants: { user: req.result._id, score: 0, solvedProblems: [] } }
            },
            { new: true }
        );

        if (!result) {
            // Re-fetch to determine exact failure reason
            const contest = await Contest.findById(req.params.id);
            if (!contest) return res.status(404).json({ error: 'Contest not found' });
            
            const userId = req.result._id.toString();
            if (contest.participants.some(p => p.user.toString() === userId)) {
                return res.status(400).json({ error: 'Already registered for this contest' });
            }
            if (contest.participants.length >= contest.capacity) {
                return res.status(400).json({ error: 'Contest is full' });
            }
            return res.status(400).json({ error: 'Cannot register for this contest' });
        }

        res.status(200).json({ message: 'Registered successfully', participantCount: result.participants.length });
    } catch (err) {
        res.status(500).json({ error: 'Failed to register: ' + err.message });
    }
};

// POST /:id/unregister — unregister from upcoming contest
exports.unregisterContest = async (req, res) => {
    try {
        const contest = await Contest.findById(req.params.id);
        if (!contest) return res.status(404).json({ error: 'Contest not found' });

        if (contest.status !== 'Upcoming') {
            return res.status(400).json({ error: 'Can only unregister from upcoming contests' });
        }

        const userId = req.result._id.toString();
        const idx = contest.participants.findIndex(p => p.user.toString() === userId);
        if (idx === -1) {
            return res.status(400).json({ error: 'Not registered for this contest' });
        }

        contest.participants.splice(idx, 1);
        await contest.save();

        res.status(200).json({ message: 'Unregistered successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to unregister: ' + err.message });
    }
};

// POST /:id/submit/:problemId — submit solution in a contest
exports.submitSolution = async (req, res) => {
    try {
        const { id: contestId, problemId } = req.params;
        let { code, language } = req.body;
        const userId = req.result._id.toString();

        if (!code || !language) {
            return res.status(400).json({ error: 'Code and language are required' });
        }

        const contest = await Contest.findById(contestId);
        if (!contest) return res.status(404).json({ error: 'Contest not found' });

        // Sync status and persist if changed
        const now = new Date();
        let statusChanged = false;
        if (contest.status === 'Upcoming' && contest.startTime <= now) {
            contest.status = 'Ongoing';
            statusChanged = true;
            await contest.save();
        }
        if (contest.status === 'Ongoing' && contest.endTime <= now) {
            contest.status = 'Finished';
            statusChanged = true;
            await contest.save();
        }
        
        if (contest.status !== 'Ongoing') {
            return res.status(400).json({ error: 'Contest is not currently active' });
        }

        const participant = contest.participants.find(p => p.user.toString() === userId);
        if (!participant) {
            return res.status(403).json({ error: 'You are not registered for this contest' });
        }

        if (!contest.problems.some(p => p.toString() === problemId)) {
            return res.status(400).json({ error: 'Problem is not part of this contest' });
        }

        if (participant.solvedProblems.some(p => p.toString() === problemId)) {
            return res.status(400).json({ error: 'You have already solved this problem in this contest' });
        }

        const problem = await Problem.findById(problemId);
        if (!problem) return res.status(404).json({ error: 'Problem not found' });

        if (language === 'cpp') language = 'c++';
        const languageId = getLanguageById(language);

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
        let status = 'accepted';
        let errorMessage = null;

        for (const test of testResults) {
            // Parse time safely
            const t = Number(test.time);
            const safeTime = Number.isFinite(t) ? t : 0;
            
            // Parse memory safely
            const m = Number(test.memory);
            const safeMemory = Number.isFinite(m) ? m : 0;

            switch (test.status_id) {
                case 3: // Accepted
                    testCasesPassed++;
                    runtime += safeTime;
                    memory = Math.max(memory, safeMemory);
                    break;
                case 4: // Wrong Answer
                    if (status === 'accepted') status = 'wrong';
                    if (!errorMessage) errorMessage = test.stdout || test.message;
                    break;
                case 5: // Time Limit Exceeded
                    if (status === 'accepted') status = 'timeout';
                    if (!errorMessage) errorMessage = 'Time limit exceeded';
                    break;
                case 6: // Compilation Error
                    if (status === 'accepted') status = 'compile_error';
                    if (!errorMessage) errorMessage = test.compile_output || test.message;
                    break;
                case 7: // Runtime Error
                    if (status === 'accepted') status = 'runtime_error';
                    if (!errorMessage) errorMessage = test.stderr || test.message;
                    break;
                default:
                    if (status === 'accepted') status = 'error';
                    if (!errorMessage) errorMessage = test.message || 'Unknown error';
                    break;
            }
        }

        // Score based on difficulty
        const difficultyPoints = { easy: 100, medium: 200, hard: 300 };

        if (status === 'accepted') {
            const points = difficultyPoints[problem.difficulty] || 100;
            participant.score += points;
            participant.solvedProblems.push(problemId);
            participant.finishTime = new Date();
        }

        await contest.save();

        // Also create a Submission record
        await Submission.create({
            userId: req.result._id,
            problemId,
            code,
            language,
            status,
            runtime,
            memory,
            errorMessage,
            testCasesPassed,
            testCasesTotal: problem.hiddenTestCases.length
        });

        if (status === 'accepted') {
            await User.findByIdAndUpdate(userId, { $addToSet: { problemSolved: problemId } });
        }

        res.status(200).json({
            accepted: status === 'accepted',
            status,
            testCasesPassed,
            testCasesTotal: problem.hiddenTestCases.length,
            runtime,
            memory,
            errorMessage,
            pointsEarned: status === 'accepted' ? (difficultyPoints[problem.difficulty] || 100) : 0,
            totalScore: participant.score
        });
    } catch (err) {
        res.status(500).json({ error: 'Submission failed: ' + err.message });
    }
};

// GET /:id/leaderboard — get contest leaderboard
exports.getLeaderboard = async (req, res) => {
    try {
        const contest = await Contest.findById(req.params.id)
            .populate('participants.user', 'firstName lastName username avatar');

        if (!contest) return res.status(404).json({ error: 'Contest not found' });

        const leaderboard = contest.participants
            .map(p => ({
                user: p.user,
                score: p.score,
                problemsSolved: p.solvedProblems?.length || 0,
                finishTime: p.finishTime
            }))
            .sort((a, b) => {
                if (b.score !== a.score) return b.score - a.score;
                if (a.finishTime && b.finishTime) return a.finishTime - b.finishTime;
                return 0;
            })
            .map((entry, index) => ({ rank: index + 1, ...entry }));

        res.status(200).json({ leaderboard, totalParticipants: leaderboard.length });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch leaderboard: ' + err.message });
    }
};
