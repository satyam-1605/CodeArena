const express = require('express');
const router = express.Router();
const {
    startSession,
    submitAnswer,
    getNextQuestion,
    endSession,
    getSession,
    getUserSessions
} = require('../controllers/interviewController');
const userMiddleware = require('../middleware/userMiddleware');

router.get('/', userMiddleware, getUserSessions);
router.post('/start', userMiddleware, startSession);

router.get('/:sessionId', userMiddleware, getSession);
router.post('/:sessionId/answer', userMiddleware, submitAnswer);
router.post('/:sessionId/next-question', userMiddleware, getNextQuestion);
router.post('/:sessionId/end', userMiddleware, endSession);

module.exports = router;
