require('dotenv').config();
const http = require('http');
const app = require('./app');
const main = require('./config/db');
const redisClient = require('./config/redis');
const { initializeSocket } = require('./services/socketService');

const server = http.createServer(app);
initializeSocket(server);

const InitializeConnection = async () => {
    try {
        await Promise.all([main(), redisClient.connect()]);
        console.log('DB connected');

        server.listen(process.env.PORT, () => {
            console.log('Server listening at port number:' + process.env.PORT);
        });
    } catch (err) {
        console.error('Error:' + err);
        process.exit(1);
    }
};

InitializeConnection();
