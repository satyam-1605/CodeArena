/**
 * Achievement system — checks user stats and awards new badges.
 * Badges are stored as string IDs in user.achievements.
 */

const User = require('../models/user');
const Submission = require('../models/submission');
const Problem = require('../models/problem');

// Badge definitions — each has an id, title, description, icon, and unlock condition
const BADGES = [
    { id: 'first_solve', title: 'First Blood', description: 'Solved your first problem', icon: '🎯', color: '#22c55e' },
    { id: 'ten_solves', title: 'Getting Started', description: 'Solved 10 problems', icon: '🔥', color: '#f59e0b' },
    { id: 'fifty_solves', title: 'Halfway There', description: 'Solved 50 problems', icon: '⚡', color: '#8b5cf6' },
    { id: 'hundred_solves', title: 'Century', description: 'Solved 100 problems', icon: '💯', color: '#ef4444' },
    { id: 'easy_master', title: 'Easy Master', description: 'Solved 20 easy problems', icon: '🟢', color: '#22c55e' },
    { id: 'medium_master', title: 'Medium Master', description: 'Solved 15 medium problems', icon: '🟡', color: '#f59e0b' },
    { id: 'hard_master', title: 'Hard Mode', description: 'Solved 5 hard problems', icon: '🔴', color: '#ef4444' },
    { id: 'polyglot', title: 'Polyglot', description: 'Solved in 3 different languages', icon: '🌐', color: '#06b6d4' },
    { id: 'multilingual', title: 'Multilingual', description: 'Solved in 5 different languages', icon: '🗺️', color: '#3b82f6' },
    { id: 'week_warrior', title: 'Week Warrior', description: '7-day solve streak', icon: '🏆', color: '#f59e0b' },
    { id: 'speed_demon', title: 'Speed Demon', description: 'Accepted on first try', icon: '⚡', color: '#eab308' },
    { id: 'dp_expert', title: 'DP Expert', description: 'Solved 5 DP problems', icon: '🧠', color: '#8b5cf6' },
    { id: 'graph_guru', title: 'Graph Guru', description: 'Solved 5 graph problems', icon: '🕸️', color: '#ec4899' },
    { id: 'array_ace', title: 'Array Ace', description: 'Solved 10 array problems', icon: '📊', color: '#3b82f6' },
    { id: 'bookmarker', title: 'Bookmarker', description: 'Bookmarked 5 problems', icon: '🔖', color: '#f59e0b' },
];

/**
 * Check user's stats and award any newly-earned badges.
 * Returns array of newly-earned badge objects.
 */
async function checkAchievements(userId) {
    try {
        const user = await User.findById(userId).populate('problemSolved', 'difficulty tags');
        if (!user) return [];

        const existing = new Set(user.achievements || []);
        const newlyEarned = [];
        const solved = user.problemSolved || [];

        // Count by difficulty
        const easyCount = solved.filter(p => p.difficulty === 'easy').length;
        const mediumCount = solved.filter(p => p.difficulty === 'medium').length;
        const hardCount = solved.filter(p => p.difficulty === 'hard').length;
        const totalCount = solved.length;

        // Count by tag
        const dpCount = solved.filter(p => p.tags === 'dp').length;
        const graphCount = solved.filter(p => p.tags === 'graph').length;
        const arrayCount = solved.filter(p => p.tags === 'array').length;

        // Count unique languages from accepted submissions
        const langs = await Submission.distinct('language', { userId, status: 'accepted' });
        const langCount = langs.length;

        // Check first-try acceptance for any problem
        const recentAccepted = await Submission.findOne({ userId, status: 'accepted' }).sort({ createdAt: -1 });
        const firstTry = recentAccepted
            ? (await Submission.countDocuments({ userId, problemId: recentAccepted.problemId })) === 1
            : false;

        // Bookmarks
        const bookmarkCount = (user.bookmarkedProblems || []).length;

        // Rules
        const check = (id, condition) => {
            if (condition && !existing.has(id)) {
                newlyEarned.push(BADGES.find(b => b.id === id));
                existing.add(id);
            }
        };

        check('first_solve', totalCount >= 1);
        check('ten_solves', totalCount >= 10);
        check('fifty_solves', totalCount >= 50);
        check('hundred_solves', totalCount >= 100);
        check('easy_master', easyCount >= 20);
        check('medium_master', mediumCount >= 15);
        check('hard_master', hardCount >= 5);
        check('polyglot', langCount >= 3);
        check('multilingual', langCount >= 5);
        check('speed_demon', firstTry);
        check('dp_expert', dpCount >= 5);
        check('graph_guru', graphCount >= 5);
        check('array_ace', arrayCount >= 10);
        check('bookmarker', bookmarkCount >= 5);

        // Streak check
        const streak = await calculateStreak(userId);
        check('week_warrior', streak >= 7);

        if (newlyEarned.length > 0) {
            user.achievements = Array.from(existing);
            await user.save();
        }

        return newlyEarned.filter(Boolean);
    } catch (err) {
        console.error('Achievement check failed:', err);
        return [];
    }
}

async function calculateStreak(userId) {
    const submissions = await Submission.find({
        userId,
        status: 'accepted'
    }).select('createdAt').sort({ createdAt: -1 });

    if (submissions.length === 0) return 0;

    const dates = [...new Set(submissions.map(s =>
        s.createdAt.toISOString().slice(0, 10)
    ))].sort().reverse();

    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

    if (dates[0] !== today && dates[0] !== yesterday) return 0;

    let streak = 1;
    for (let i = 1; i < dates.length; i++) {
        const prev = new Date(dates[i - 1]);
        const curr = new Date(dates[i]);
        const diff = (prev - curr) / 86400000;
        if (diff === 1) streak++;
        else break;
    }
    return streak;
}

function getAllBadges() {
    return BADGES;
}

module.exports = { checkAchievements, getAllBadges, BADGES };
