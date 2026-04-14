const express = require('express');
const router = express.Router();
const {
    listRooms,
    createRoom,
    joinRoom,
    leaveRoom,
    startGame,
    submitCode,
    getRoomStatus,
    deleteRoom
} = require('../controllers/gameRoomController');
const userMiddleware = require('../middleware/userMiddleware');

router.get('/', userMiddleware, listRooms);
router.post('/create', userMiddleware, createRoom);

router.get('/:roomId', getRoomStatus);
router.post('/:roomId/join', userMiddleware, joinRoom);
router.post('/:roomId/leave', userMiddleware, leaveRoom);
router.post('/:roomId/start', userMiddleware, startGame);
router.post('/:roomId/submit', userMiddleware, submitCode);
router.delete('/:roomId', userMiddleware, deleteRoom);

module.exports = router;
