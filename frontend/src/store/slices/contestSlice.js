import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    contests: [],
    activeContest: null,
    leaderboard: [],
    pagination: { total: 0, page: 1, pages: 0 },
    statusFilter: '',
    loading: false,
    error: null
};

export const contestSlice = createSlice({
    name: 'contest',
    initialState,
    reducers: {
        setContests: (state, action) => {
            state.contests = action.payload.contests;
            state.pagination = action.payload.pagination;
        },
        setActiveContest: (state, action) => {
            state.activeContest = action.payload;
        },
        updateLeaderboard: (state, action) => {
            state.leaderboard = action.payload;
        },
        setStatusFilter: (state, action) => {
            state.statusFilter = action.payload;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        resetContest: () => initialState
    }
});

export const {
    setContests,
    setActiveContest,
    updateLeaderboard,
    setStatusFilter,
    setLoading,
    setError,
    resetContest
} = contestSlice.actions;
export default contestSlice.reducer;
