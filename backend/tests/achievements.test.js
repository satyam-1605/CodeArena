const { checkAchievements, getAllBadges, BADGES } = require('../src/utils/achievements');
const User = require('../src/models/user');
const Problem = require('../src/models/problem');
const Submission = require('../src/models/submission');
const { connectDB, disconnectDB, clearDB } = require('./setup');

beforeAll(async () => { await connectDB(); });
afterAll(async () => { await disconnectDB(); });
afterEach(async () => { await clearDB(); });

async function createProblem(difficulty, tags = 'array') {
    const creator = await User.create({
        firstName: 'Creator',
        emailId: `creator-${Date.now()}-${Math.random()}@example.com`,
        password: 'Str0ng!Pass',
        authProvider: ['local']
    });
    return Problem.create({
        title: `P-${Date.now()}-${Math.random()}`,
        description: 'd',
        difficulty,
        tags,
        visibleTestCases: [{ input: '1', output: '1', explanation: 'e' }],
        hiddenTestCases: [{ input: '1', output: '1' }],
        startCode: [{ language: 'javascript', initialCode: '//' }],
        referenceSolution: [{ language: 'javascript', completeCode: '//' }],
        problemCreator: creator._id
    });
}

describe('achievements.getAllBadges', () => {
    test('exposes 15 badges', () => {
        expect(getAllBadges()).toHaveLength(15);
    });

    test('every badge has id/title/description/icon/color', () => {
        for (const b of BADGES) {
            expect(b.id).toBeTruthy();
            expect(b.title).toBeTruthy();
            expect(b.description).toBeTruthy();
            expect(b.icon).toBeTruthy();
            expect(b.color).toMatch(/^#/);
        }
    });
});

describe('checkAchievements', () => {
    test('awards first_solve on first solved problem', async () => {
        const p = await createProblem('easy');
        const user = await User.create({
            firstName: 'Tester',
            emailId: 'tester@example.com',
            password: 'hashed',
            authProvider: ['local'],
            problemSolved: [p._id]
        });
        await Submission.create({
            userId: user._id, problemId: p._id, code: 'x',
            language: 'javascript', status: 'accepted'
        });

        const earned = await checkAchievements(user._id);
        const ids = earned.map(b => b.id);
        expect(ids).toContain('first_solve');

        const after = await User.findById(user._id);
        expect(after.achievements).toContain('first_solve');
    });

    test('does not re-award badges on second call', async () => {
        const p = await createProblem('easy');
        const user = await User.create({
            firstName: 'Tester',
            emailId: 'tester2@example.com',
            password: 'hashed',
            authProvider: ['local'],
            problemSolved: [p._id]
        });
        await Submission.create({
            userId: user._id, problemId: p._id, code: 'x',
            language: 'javascript', status: 'accepted'
        });

        await checkAchievements(user._id);
        const second = await checkAchievements(user._id);
        expect(second).toHaveLength(0);
    });

    test('awards bookmarker at 5 bookmarks', async () => {
        const problems = await Promise.all([1, 2, 3, 4, 5].map(() => createProblem('easy')));
        const user = await User.create({
            firstName: 'Book',
            emailId: 'book@example.com',
            password: 'hashed',
            authProvider: ['local'],
            bookmarkedProblems: problems.map(p => p._id)
        });

        const earned = await checkAchievements(user._id);
        expect(earned.map(b => b.id)).toContain('bookmarker');
    });

    test('awards polyglot after solving in 3 languages', async () => {
        const p = await createProblem('easy');
        const user = await User.create({
            firstName: 'Poly',
            emailId: 'poly@example.com',
            password: 'hashed',
            authProvider: ['local'],
            problemSolved: [p._id]
        });
        for (const lang of ['javascript', 'python', 'java']) {
            await Submission.create({
                userId: user._id, problemId: p._id, code: 'x',
                language: lang, status: 'accepted'
            });
        }

        const earned = await checkAchievements(user._id);
        expect(earned.map(b => b.id)).toContain('polyglot');
    });

    test('returns empty array for non-existent user', async () => {
        const mongoose = require('mongoose');
        const fakeId = new mongoose.Types.ObjectId();
        const earned = await checkAchievements(fakeId);
        expect(earned).toEqual([]);
    });
});
