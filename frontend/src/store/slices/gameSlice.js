import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    roomId: null,
    room: null,
    problem: null,
    participants: [],
    status: 'idle',
    code: '',
    language: 'javascript',
    winner: null,
    chatMessages: [],
    submissionResult: null
};

export const gameSlice = createSlice({
    name: 'game',
    initialState,
    reducers: {
        setRoomInfo: (state, action) => {
            const room = action.payload;
            state.room = room;
            state.roomId = room.roomId;
            state.participants = room.participants || [];
            state.status = room.status;
            state.winner = room.winner;
            state.problem = room.problem;
        },
        updateRoom: (state, action) => {
            const room = action.payload;
            state.room = room;
            state.participants = room.participants || [];
            state.status = room.status;
            state.winner = room.winner;
        },
        updateParticipants: (state, action) => {
            state.participants = action.payload;
        },
        updateCode: (state, action) => {
            state.code = action.payload;
        },
        setLanguage: (state, action) => {
            state.language = action.payload;
        },
        setSubmissionResult: (state, action) => {
            state.submissionResult = action.payload;
        },
        addChatMessage: (state, action) => {
            state.chatMessages.push(action.payload);
        },
        setWinner: (state, action) => {
            state.winner = action.payload;
            state.status = 'Finished';
        },
        resetGame: () => initialState
    }
});

export const {
    setRoomInfo,
    updateRoom,
    updateParticipants,
    updateCode,
    setLanguage,
    setSubmissionResult,
    addChatMessage,
    setWinner,
    resetGame
} = gameSlice.actions;
export default gameSlice.reducer;
