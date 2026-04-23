// REORDER THE ROUTES like this:
const express = require('express');
const ProfileRouter = express.Router();
const userMiddleware = require('../middleware/userMiddleware');
const uploadAvatar = require('../middleware/uploadAvatar');
const {getMyProfile,updateProfile,uploadAvatars,getUserSubmissions,getSolvedProblems,getUserActivity,getUserStats,getUserAchievements} = require('../controllers/profileController');

// ========== AUTHENTICATED ROUTES (current user) ==========
ProfileRouter.get('/me', userMiddleware, getMyProfile);
ProfileRouter.put('/update', userMiddleware, updateProfile);
ProfileRouter.post('/upload-avatar', userMiddleware, uploadAvatar.single('avatar'), uploadAvatars);

// ========== PUBLIC ROUTES (any user by userId) ==========
ProfileRouter.get('/:userId/stats', getUserStats);
ProfileRouter.get('/:userId/submissions', getUserSubmissions);
ProfileRouter.get('/:userId/solved-problems', getSolvedProblems);
ProfileRouter.get('/:userId/activity', getUserActivity);
ProfileRouter.get('/:userId/achievements', getUserAchievements);

// ========== PUBLIC PROFILE (by username) - MUST BE LAST ==========


module.exports = ProfileRouter;