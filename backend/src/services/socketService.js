const { Server } = require('socket.io');

let io;

const initializeSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: 'http://localhost:5173',
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        // --- Room management ---
        socket.on('join-room', (roomId) => {
            socket.join(roomId);
            socket.to(roomId).emit('room-update', {
                type: 'player-joined',
                socketId: socket.id
            });
        });

        socket.on('leave-room', (roomId) => {
            socket.leave(roomId);
            socket.to(roomId).emit('room-update', {
                type: 'player-left',
                socketId: socket.id
            });
        });

        // --- Game events ---
        socket.on('game-start', (roomId) => {
            io.to(roomId).emit('game-start', { startedAt: new Date() });
        });

        socket.on('code-update', (data) => {
            socket.to(data.roomId).emit('code-update', {
                userId: data.userId,
                code: data.code
            });
        });

        socket.on('player-submitted', (data) => {
            socket.to(data.roomId).emit('player-submitted', {
                userId: data.userId,
                testCasesPassed: data.testCasesPassed,
                testCasesTotal: data.testCasesTotal,
                accepted: data.accepted
            });
        });

        socket.on('game-end', (data) => {
            io.to(data.roomId).emit('game-end', {
                winner: data.winner,
                finishedAt: new Date()
            });
        });

        // --- Chat ---
        socket.on('chat-message', (data) => {
            io.to(data.roomId).emit('chat-message', {
                userId: data.userId,
                username: data.username,
                message: data.message,
                timestamp: new Date()
            });
        });

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });

    return io;
};

const getIO = () => {
    if (!io) throw new Error('Socket.io not initialized');
    return io;
};

module.exports = { initializeSocket, getIO };
