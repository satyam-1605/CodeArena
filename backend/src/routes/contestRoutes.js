const express = require('express');
const router = express.Router();
const {
    getContests,
    getContestById,
    createContest,
    updateContest,
    deleteContest,
    registerContest,
    unregisterContest,
    submitSolution,
    getLeaderboard
} = require('../controllers/contestController');
const adminMiddleware = require('../middleware/adminMidddleware');
const userMiddleware = require('../middleware/userMiddleware');

router.get('/', getContests);
router.get('/:id', getContestById);
router.get('/:id/leaderboard', getLeaderboard);

router.post('/', adminMiddleware, createContest);
router.put('/:id', adminMiddleware, updateContest);
router.delete('/:id', adminMiddleware, deleteContest);

router.post('/:id/register', userMiddleware, registerContest);
router.post('/:id/unregister', userMiddleware, unregisterContest);
router.post('/:id/submit/:problemId', userMiddleware, submitSolution);

module.exports = router;
