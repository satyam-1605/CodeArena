import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../authSlice';
import gameReducer from './slices/gameSlice';
import contestReducer from './slices/contestSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    game: gameReducer,
    contest: contestReducer
  }
});
