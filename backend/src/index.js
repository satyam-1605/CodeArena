const express = require('express')
const app = express();
const http = require('http');
const server = http.createServer(app);
require('dotenv').config();
const main = require('./config/db');
const cookieParser = require('cookie-parser');
const authRouter = require("./routes/userAuth");
const redisClient = require("./config/redis")
const problemRouter = require("./routes/problemCreator")
const submitRouter = require("./routes/submit")
const aiRouter = require("./routes/aiChatting");
const videoRouter = require("./routes/videoCreator");
const profileRouter = require("./routes/profile");

const contestRouter = require("./routes/contestRoutes");
const gameRoomRouter = require("./routes/gameRoomRoutes");
const interviewRouter = require("./routes/interviewRoutes");
const dsaRouter = require("./routes/dsaRoutes");

const cors = require('cors')
const passport = require('passport');
require('./config/passport');
const { initializeSocket } = require('./services/socketService');

// Initialize Socket.io
initializeSocket(server);

app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
}))

app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

app.use('/user', authRouter);
app.use('/problem', problemRouter);
app.use('/submission', submitRouter);
app.use('/ai', aiRouter);
app.use("/video", videoRouter);
app.use('/profile', profileRouter);

app.use('/api/contests', contestRouter);
app.use('/api/rooms', gameRoomRouter);
app.use('/api/interviews', interviewRouter);
app.use('/api/dsa', dsaRouter);

const InitializeConnection = async () => {

    try {
        await Promise.all([main(), redisClient.connect()]);
        console.log("DB connected");

        server.listen(process.env.PORT, () => {
            console.log("Server listening at port number:" + process.env.PORT);
        })
    }
    catch (err) {
        console.error("Error:" + err);
        process.exit(1);
    }
}
InitializeConnection();


