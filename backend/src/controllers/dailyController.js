const DailyProblem = require('../models/DailyProblem');
const Problem = require('../models/problem');

const todayStr = () => new Date().toISOString().slice(0, 10);

// GET /api/daily/today — get today's problem (public)
exports.getToday = async (req, res) => {
    try {
        const today = todayStr();
        const daily = await DailyProblem.findOne({ date: today })
            .populate('problem', 'title difficulty tags');

        if (!daily) return res.status(200).json({ daily: null });

        const userId = req.result?._id?.toString();
        const solved = userId
            ? daily.solvedBy.some(s => s.user?.toString() === userId)
            : false;

        res.status(200).json({
            daily: {
                _id: daily._id,
                date: daily.date,
                problem: daily.problem,
                bonusPoints: daily.bonusPoints,
                solvedBy: daily.solvedBy.length,
                solvedByCurrentUser: solved
            }
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch daily problem: ' + err.message });
    }
};

// GET /api/daily — list upcoming/past daily problems (admin)
exports.listAll = async (req, res) => {
    try {
        const dailies = await DailyProblem.find({})
            .populate('problem', 'title difficulty tags')
            .sort({ date: -1 })
            .limit(50);
        res.status(200).json({ dailies });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch: ' + err.message });
    }
};

// POST /api/daily — schedule a daily problem (admin)
exports.create = async (req, res) => {
    try {
        const { date, problemId, bonusPoints } = req.body;
        if (!date || !problemId) {
            return res.status(400).json({ error: 'date and problemId are required' });
        }

        const problem = await Problem.findById(problemId);
        if (!problem) return res.status(404).json({ error: 'Problem not found' });

        const existing = await DailyProblem.findOne({ date });
        if (existing) {
            return res.status(400).json({ error: 'A daily problem already exists for this date' });
        }

        const daily = await DailyProblem.create({
            date,
            problem: problemId,
            bonusPoints: bonusPoints || 50
        });

        await daily.populate('problem', 'title difficulty tags');
        res.status(201).json({ daily });
    } catch (err) {
        res.status(500).json({ error: 'Failed to create: ' + err.message });
    }
};

// DELETE /api/daily/:id — remove a scheduled daily (admin)
exports.remove = async (req, res) => {
    try {
        const daily = await DailyProblem.findById(req.params.id);
        if (!daily) return res.status(404).json({ error: 'Not found' });

        if (daily.date < todayStr()) {
            return res.status(400).json({ error: 'Cannot delete past daily problems' });
        }

        await DailyProblem.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete: ' + err.message });
    }
};

// Helper — record that a user solved today's daily
exports.recordDailySolve = async (userId, problemId) => {
    try {
        const today = todayStr();
        const daily = await DailyProblem.findOne({ date: today, problem: problemId });
        if (!daily) return false;

        const already = daily.solvedBy.some(s => s.user?.toString() === userId.toString());
        if (already) return false;

        daily.solvedBy.push({ user: userId, solvedAt: new Date() });
        await daily.save();
        return true;
    } catch {
        return false;
    }
};
