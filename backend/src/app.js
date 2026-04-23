const { initSentry, Sentry } = require('./config/sentry');
initSentry();

const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const morgan = require('morgan');
const passport = require('passport');

require('./config/passport');

const authRouter = require('./routes/userAuth');
const problemRouter = require('./routes/problemCreator');
const submitRouter = require('./routes/submit');
const aiRouter = require('./routes/aiChatting');
const videoRouter = require('./routes/videoCreator');
const profileRouter = require('./routes/profile');
const contestRouter = require('./routes/contestRoutes');
const gameRoomRouter = require('./routes/gameRoomRoutes');
const interviewRouter = require('./routes/interviewRoutes');
const dsaRouter = require('./routes/dsaRoutes');
const dailyRouter = require('./routes/dailyRoutes');
const leaderboardRouter = require('./routes/leaderboardRoutes');

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
}));

if (process.env.NODE_ENV !== 'test') {
    app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

app.use('/user', authRouter);
app.use('/problem', problemRouter);
app.use('/submission', submitRouter);
app.use('/ai', aiRouter);
app.use('/video', videoRouter);
app.use('/profile', profileRouter);
app.use('/api/contests', contestRouter);
app.use('/api/rooms', gameRoomRouter);
app.use('/api/interviews', interviewRouter);
app.use('/api/dsa', dsaRouter);
app.use('/api/daily', dailyRouter);
app.use('/api/leaderboard', leaderboardRouter);

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

// Sentry error handler — must come after routes.
if (process.env.SENTRY_DSN && process.env.NODE_ENV !== 'test' && typeof Sentry.setupExpressErrorHandler === 'function') {
    Sentry.setupExpressErrorHandler(app);
}

module.exports = app;
