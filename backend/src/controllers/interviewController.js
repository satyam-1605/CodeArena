const InterviewSession = require('../models/InterviewSession');
const User = require('../models/user');
const {
    generateInterviewQuestion,
    evaluateAnswer,
    generateSessionSummary
} = require('../services/geminiService');

// POST /start — start a new interview session
exports.startSession = async (req, res) => {
    let mongoSession = null;
    try {
        mongoSession = await require('mongoose').startSession();
        mongoSession.startTransaction();
        
        const { difficulty, topic } = req.body;
        const userId = req.result._id;

        if (!difficulty || !['Easy', 'Medium', 'Hard'].includes(difficulty)) {
            return res.status(400).json({ error: 'Valid difficulty is required (Easy, Medium, Hard)' });
        }

        const firstQuestion = await generateInterviewQuestion(difficulty, topic);

        const session = new InterviewSession({
            user: userId,
            difficulty,
            topic: topic || 'general',
            status: 'active',
            questions: [firstQuestion]
        });

        await session.save({ session: mongoSession });

        // Link session to user's interview history
        await User.findByIdAndUpdate(userId, {
            $push: { interviewHistory: session._id }
        }, { session: mongoSession });

        await mongoSession.commitTransaction();

        res.status(201).json({
            session: {
                _id: session._id,
                difficulty: session.difficulty,
                topic: session.topic,
                status: session.status,
                createdAt: session.createdAt
            },
            currentQuestion: {
                _id: session.questions[0]._id,
                questionText: firstQuestion.questionText
            },
            questionNumber: 1
        });
    } catch (err) {
        if (mongoSession) {
            await mongoSession.abortTransaction();
        }
        res.status(500).json({ error: 'Failed to start interview: ' + err.message });
    } finally {
        if (mongoSession) {
            mongoSession.endSession();
        }
    }
};

// POST /:sessionId/answer — submit answer and get evaluation
exports.submitAnswer = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { questionId, userAnswer } = req.body;
        const userId = req.result._id.toString();

        if (!questionId || !userAnswer) {
            return res.status(400).json({ error: 'questionId and userAnswer are required' });
        }

        const session = await InterviewSession.findById(sessionId);
        if (!session) return res.status(404).json({ error: 'Session not found' });

        if (session.user.toString() !== userId) {
            return res.status(403).json({ error: 'This is not your interview session' });
        }

        if (session.status === 'completed') {
            return res.status(400).json({ error: 'This session is already completed' });
        }

        const question = session.questions.id(questionId);
        if (!question) return res.status(404).json({ error: 'Question not found' });

        // Check if already answered
        if (session.answers.some(a => a.questionId?.toString() === questionId)) {
            return res.status(400).json({ error: 'This question has already been answered' });
        }

        const evaluation = await evaluateAnswer(question.questionText, userAnswer);

        session.answers.push({
            questionId,
            userAnswer,
            score: evaluation.score,
            feedback: evaluation.feedback
        });

        // Recalculate overall score
        const totalScore = session.answers.reduce((sum, a) => sum + (a.score || 0), 0);
        session.overallScore = Math.round(totalScore / session.answers.length);

        await session.save();

        res.status(200).json({
            evaluation,
            questionsAnswered: session.answers.length,
            questionsTotal: session.questions.length,
            currentOverallScore: session.overallScore
        });
    } catch (err) {
        res.status(500).json({ error: 'Evaluation failed: ' + err.message });
    }
};

// POST /:sessionId/next-question — generate and add next question
exports.getNextQuestion = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const userId = req.result._id.toString();

        const session = await InterviewSession.findById(sessionId);
        if (!session) return res.status(404).json({ error: 'Session not found' });

        if (session.user.toString() !== userId) {
            return res.status(403).json({ error: 'This is not your interview session' });
        }

        if (session.status === 'completed') {
            return res.status(400).json({ error: 'This session is already completed' });
        }

        // Build set of answered question IDs
        const answeredIds = new Set(session.answers.map(a => a.questionId?.toString()));
        
        // Find first unanswered question
        const unansweredQuestion = session.questions.find(
            q => !answeredIds.has(q._id.toString())
        );
        
        if (unansweredQuestion) {
            // Find the position of this question
            const questionIndex = session.questions.findIndex(
                q => q._id.toString() === unansweredQuestion._id.toString()
            );
            return res.status(200).json({
                currentQuestion: {
                    _id: unansweredQuestion._id,
                    questionText: unansweredQuestion.questionText
                },
                questionNumber: questionIndex + 1,
                message: 'You have an unanswered question'
            });
        }

        const newQuestion = await generateInterviewQuestion(session.difficulty, session.topic);
        session.questions.push(newQuestion);
        await session.save();

        const addedQuestion = session.questions[session.questions.length - 1];

        res.status(200).json({
            currentQuestion: {
                _id: addedQuestion._id,
                questionText: newQuestion.questionText
            },
            questionNumber: session.questions.length
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to generate next question: ' + err.message });
    }
};

// POST /:sessionId/end — end session and generate summary
exports.endSession = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const userId = req.result._id.toString();

        const session = await InterviewSession.findById(sessionId);
        if (!session) return res.status(404).json({ error: 'Session not found' });

        if (session.user.toString() !== userId) {
            return res.status(403).json({ error: 'This is not your interview session' });
        }

        if (session.status === 'completed') {
            return res.status(400).json({ error: 'Session is already completed' });
        }

        if (session.answers.length === 0) {
            return res.status(400).json({ error: 'Cannot end session with no answers' });
        }

        // Generate summary via Gemini
        const summaryResult = await generateSessionSummary(
            session.questions,
            session.answers,
            session.difficulty,
            session.topic
        );

        session.status = 'completed';
        session.completedAt = new Date();
        session.summary = summaryResult.summary;
        session.overallScore = summaryResult.overallScore;

        await session.save();

        res.status(200).json({
            session: {
                _id: session._id,
                difficulty: session.difficulty,
                topic: session.topic,
                status: session.status,
                questionsAnswered: session.answers.length,
                overallScore: session.overallScore,
                summary: session.summary,
                completedAt: session.completedAt,
                createdAt: session.createdAt
            }
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to end session: ' + err.message });
    }
};

// GET /:sessionId — get session details
exports.getSession = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const userId = req.result._id.toString();

        const session = await InterviewSession.findById(sessionId);
        if (!session) return res.status(404).json({ error: 'Session not found' });

        if (session.user.toString() !== userId) {
            return res.status(403).json({ error: 'This is not your interview session' });
        }

        res.status(200).json(session);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch session: ' + err.message });
    }
};

// GET / — get user's interview history
exports.getUserSessions = async (req, res) => {
    try {
        const userId = req.result._id;
        const { status, page = '1', limit = '10' } = req.query;

        const filter = { user: userId };
        if (status) filter.status = status;

        // Safely parse and validate pagination
        const pageNum = Math.max(1, parseInt(page) || 1);
        const limitNum = Math.max(1, Math.min(parseInt(limit) || 10, 100));
        const skip = (pageNum - 1) * limitNum;

        const [sessions, total] = await Promise.all([
            InterviewSession.find(filter)
                .select('difficulty topic status overallScore questionsCount createdAt completedAt')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .lean()
                .then(docs => docs.map(d => ({
                    ...d,
                    questionsAnswered: undefined,
                }))),
            InterviewSession.countDocuments(filter)
        ]);

        // Add question/answer counts
        const sessionIds = sessions.map(s => s._id);
        const fullSessions = await InterviewSession.find({ _id: { $in: sessionIds } })
            .select('questions answers')
            .lean();

        const countMap = {};
        for (const s of fullSessions) {
            countMap[s._id.toString()] = {
                questionsTotal: s.questions?.length || 0,
                questionsAnswered: s.answers?.length || 0
            };
        }

        const enriched = sessions.map(s => ({
            _id: s._id,
            difficulty: s.difficulty,
            topic: s.topic,
            status: s.status,
            overallScore: s.overallScore,
            questionsTotal: countMap[s._id.toString()]?.questionsTotal || 0,
            questionsAnswered: countMap[s._id.toString()]?.questionsAnswered || 0,
            createdAt: s.createdAt,
            completedAt: s.completedAt
        }));

        res.status(200).json({
            sessions: enriched,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch sessions: ' + err.message });
    }
};
