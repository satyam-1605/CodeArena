const User = require('../models/user');
const Problem = require('../models/problem');

// GET /api/leaderboard?limit=100
exports.getLeaderboard = async (req, res) => {
    try {
        const limit = Math.min(parseInt(req.query.limit) || 100, 500);

        // Aggregate: for each user, count solved problems by difficulty, compute score
        const users = await User.find({})
            .select('firstName lastName username emailId avatar problemSolved achievements createdAt')
            .populate('problemSolved', 'difficulty')
            .lean();

        const leaderboard = users
            .map(u => {
                const solved = u.problemSolved || [];
                const easy = solved.filter(p => p?.difficulty === 'easy').length;
                const medium = solved.filter(p => p?.difficulty === 'medium').length;
                const hard = solved.filter(p => p?.difficulty === 'hard').length;
                // Scoring: easy=10, medium=30, hard=70
                const score = easy * 10 + medium * 30 + hard * 70;
                return {
                    _id: u._id,
                    firstName: u.firstName,
                    lastName: u.lastName,
                    username: u.username,
                    avatar: u.avatar,
                    easy, medium, hard,
                    totalSolved: easy + medium + hard,
                    score,
                    badges: (u.achievements || []).length,
                    joinedAt: u.createdAt
                };
            })
            .filter(u => u.totalSolved > 0)
            .sort((a, b) => {
                if (b.score !== a.score) return b.score - a.score;
                return b.totalSolved - a.totalSolved;
            })
            .slice(0, limit)
            .map((u, i) => ({ rank: i + 1, ...u }));

        // Find current user's rank if logged in
        let currentUserRank = null;
        if (req.result?._id) {
            const currentId = req.result._id.toString();
            const found = leaderboard.find(u => u._id.toString() === currentId);
            currentUserRank = found || null;
        }

        res.status(200).json({
            leaderboard,
            total: leaderboard.length,
            currentUserRank
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch leaderboard: ' + err.message });
    }
};
