// controllers/profileController.js
const mongoose = require("mongoose");
const User = require("../models/user");
const Problem = require("../models/problem");
const Submission = require("../models/submission");
const cloudinary = require('cloudinary').v2;
const stream = require('stream');
const validator = require('validator');

// ==================== HELPER FUNCTIONS ====================

/**
 * Generate default avatar URL for users without custom avatar
 */
const generateDefaultAvatar = (user) => {
    const colors = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899'];
    
    // Use user ID for consistent color, fallback to random
    const idStr = user._id ? user._id.toString() : Math.random().toString(36);
    const colorIndex = parseInt(idStr.slice(-2), 16) % colors.length;
    const backgroundColor = colors[colorIndex];
    
    // Get initials from name
    const fullName = `${user.firstName} ${user.lastName || ''}`.trim();
    const initials = fullName
        .split(' ')
        .map(part => part.charAt(0))
        .join('')
        .toUpperCase()
        .slice(0, 2);
    
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=${backgroundColor.slice(1)}&color=fff&size=256`;
};

/**
 * Calculate comprehensive user statistics
 */
const calculateUserStats = async (userId) => {
    try {
        // 1. GET USER WITH SOLVED PROBLEMS
        const user = await User.findById(userId).populate('problemSolved', 'difficulty');
        
        if (!user) {
            return getDefaultStats();
        }

        // 2. COUNT SOLVED PROBLEMS BY DIFFICULTY
        const easySolved = countProblems(user.problemSolved, 'easy');
        const mediumSolved = countProblems(user.problemSolved, 'medium');
        const hardSolved = countProblems(user.problemSolved, 'hard');
        const totalSolved = easySolved + mediumSolved + hardSolved;

        // 3. GET SUBMISSION STATS
        const { totalSubmissions, acceptedSubmissions } = await getSubmissionStats(userId);
        const acceptanceRate = calculateAcceptanceRate(totalSubmissions, acceptedSubmissions);

        // 4. CALCULATE RANK
        const rank = calculateRank(totalSolved);

        // 5. CALCULATE STREAK
        const streak = await calculateStreak(userId);

        // 6. RETURN ALL STATS
        return {
            easySolved,
            mediumSolved,
            hardSolved,
            totalSolved,
            totalSubmissions,
            acceptedSubmissions,
            acceptanceRate,
            rank,
            streak,
            lastActive: user.updatedAt || user.createdAt
        };
        
    } catch (err) {
        console.error("Error calculating stats:", err);
        return getDefaultStats();
    }
};

/**
 * Default stats object
 */
// Helper 1: Safely count problems by difficulty
const countProblems = (problems, difficulty) => {
    if (!problems || !Array.isArray(problems)) return 0;
    return problems.filter(p => p?.difficulty === difficulty).length;
};

// Helper 2: Get submission statistics
const getSubmissionStats = async (userId) => {
    const result = await Submission.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        {
            $group: {
                _id: null,
                total: { $sum: 1 },
                accepted: { 
                    $sum: { 
                        $cond: [{ $eq: ["$status", "accepted"] }, 1, 0]
                    }
                }
            }
        }
    ]);
    
    return {
        totalSubmissions: result[0]?.total || 0,
        acceptedSubmissions: result[0]?.accepted || 0
    };
};

// Helper 3: Calculate acceptance rate
const calculateAcceptanceRate = (total, accepted) => {
    if (total === 0) return 0;
    return Math.round((accepted / total) * 100);
};

// Helper 4: Calculate rank based on problems solved
const calculateRank = (totalSolved) => {
    if (totalSolved >= 100) return 5;      // Expert
    if (totalSolved >= 50) return 4;       // Advanced
    if (totalSolved >= 25) return 3;       // Intermediate
    if (totalSolved >= 10) return 2;       // Beginner
    if (totalSolved > 0) return 1;         // Newbie
    return 0;                              // No rank
};

// Helper 5: Calculate streak (simpler version)
const calculateStreak = async (userId) => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    // Get accepted submissions from last 7 days
    const recentSubmissions = await Submission.find({
        userId,
        status: 'accepted',
        createdAt: { $gte: sevenDaysAgo }
    }).select('createdAt');
    
    if (recentSubmissions.length === 0) return 0;
    
    // Convert to date strings
    const dates = recentSubmissions.map(s => 
        s.createdAt.toISOString().split('T')[0]
    );
    const uniqueDates = [...new Set(dates)].sort();
    
    // Simple streak: count if submitted today or yesterday
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    if (uniqueDates.includes(today) || uniqueDates.includes(yesterday)) {
        // Count consecutive days
        let streak = 1;
        for (let i = 1; i < uniqueDates.length; i++) {
            const prev = new Date(uniqueDates[i-1]);
            const curr = new Date(uniqueDates[i]);
            const diffDays = (curr - prev) / (1000 * 60 * 60 * 24);
            
            if (diffDays === 1) {
                streak++;
            }
        }
        return streak;
    }
    
    return 0;
};

// Helper 6: Default empty stats
const getDefaultStats = () => ({
    easySolved: 0,
    mediumSolved: 0,
    hardSolved: 0,
    totalSolved: 0,
    totalSubmissions: 0,
    acceptedSubmissions: 0,
    acceptanceRate: 0,
    rank: 0,
    streak: 0,
    lastActive: new Date()
});

/**
 * Format user object for response
 */
// ==================== FORMATTERS ====================

// PRIVATE (logged-in user only)
const formatPrivateProfile = (user) => {
    const response = {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        emailId: user.emailId,
        age: user.age,
        role: user.role,
        bio: user.bio,
        location: user.location,
        website: user.website,
        githubUrl: user.githubUrl,
        linkedinUrl: user.linkedinUrl,
        problemSolved: user.problemSolved,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,

        // Computed
        fullName: `${user.firstName} ${user.lastName || ""}`.trim(),
        avatarUrl: user.avatar?.startsWith("http")
            ? user.avatar
            : generateDefaultAvatar(user),
        connectedAccounts: []
    };

    if (user.googleId) response.connectedAccounts.push("google");
    if (user.githubId) response.connectedAccounts.push("github");

    return response;
};



// ==================== CONTROLLER FUNCTIONS ====================

/**
 * Get current authenticated user's profile
 */
const getMyProfile = async (req, res) => {
    try {
        const userId = req.result._id;
        
        const user = await User.findById(userId)
            .select('-password -resetPasswordToken -resetPasswordExpires');
        
        if (!user) {
            return res.status(404).json({ 
                success: false,
                message: "User not found" 
            });
        }
        
        // Ensure username exists (generate if missing)
        if (!user.username) {
            const baseUsername = user.emailId.split('@')[0];
            const randomSuffix = Math.random().toString(36).substring(2, 6);
            user.username = baseUsername + randomSuffix;
            await user.save();
        }
        
        // Calculate statistics
        const stats = await calculateUserStats(userId);
        
        // Format response
        const userResponse = formatPrivateProfile(user);
        userResponse.stats = stats;
        
        res.status(200).json({
            success: true,
            user: userResponse,
            message: "Profile fetched successfully"
        });
    } catch (err) {
        console.error("Get my profile error:", err);
        res.status(500).json({ 
            success: false,
            message: "Internal Server Error" 
        });
    }
};




/**
 * Update user profile information
 */
const updateProfile = async (req, res) => {
    try {
        const userId = req.result._id;
        const updates = req.body;
        
        // Allowed fields to update
        const allowedUpdates = ['username', 'firstName', 'lastName', 'bio', 
                               'location', 'website', 'githubUrl', 'linkedinUrl', 'age'];
        const updateData = {};
        
        // Validate and filter updates
        for (const key of allowedUpdates) {
            if (updates[key] !== undefined && updates[key] !== null) {
                let value = updates[key];
                
                // Convert to string and trim (except age)
                if (key !== 'age') {
                    value = value.toString().trim();
                    
                    // Skip empty strings for required fields
                    if (value === '' && ['firstName', 'username'].includes(key)) {
                        continue;
                    }
                }
                
                // URL validation
                if (['website', 'githubUrl', 'linkedinUrl'].includes(key) && value !== '') {
                    if (!validator.isURL(value, { require_protocol: true })) {
                        return res.status(400).json({
                            success: false,
                            message: `Invalid URL format for ${key}. Include http:// or https://`
                        });
                    }
                }
                
                // Username validation
                if (key === 'username' && value !== '') {
                    // Format validation
                    if (!/^[a-zA-Z0-9_]+$/.test(value)) {
                        return res.status(400).json({
                            success: false,
                            message: 'Username can only contain letters, numbers, and underscores'
                        });
                    }
                    
                    // Length validation
                    if (value.length < 3 || value.length > 30) {
                        return res.status(400).json({
                            success: false,
                            message: 'Username must be between 3 and 30 characters'
                        });
                    }
                    
                    // Uniqueness check
                    const existingUser = await User.findOne({ 
                        username: value, 
                        _id: { $ne: new mongoose.Types.ObjectId(userId) } 
                    });
                    if (existingUser) {
                        return res.status(400).json({ 
                            success: false,
                            message: "Username already taken" 
                        });
                    }
                }
                
                // Name validation
                if (['firstName', 'lastName'].includes(key) && value !== '') {
                    if (value.length < 3 || value.length > 20) {
                        return res.status(400).json({
                            success: false,
                            message: `${key} must be between 3 and 20 characters`
                        });
                    }
                }
                
                // Age validation
                if (key === 'age') {
                    if (value === '') {
                        updateData[key] = undefined; // Remove age if empty
                    } else {
                        const age = parseInt(value);
                        if (isNaN(age) || age < 5 || age > 80) {
                            return res.status(400).json({
                                success: false,
                                message: 'Age must be between 5 and 80'
                            });
                        }
                        updateData[key] = age;
                    }
                } else {
                    updateData[key] = value;
                }
            }
        }
        
        // Update user
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updateData,
            { new: true, runValidators: true }
        ).select('-password -resetPasswordToken -resetPasswordExpires');
        
        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        // Calculate fresh stats
        const stats = await calculateUserStats(userId);
        
        // Format response
        const userResponse = formatPrivateProfile(updatedUser);
        userResponse.stats = stats;
        
        res.status(200).json({
            success: true,
            user: userResponse,
            message: "Profile updated successfully"
        });
    } catch (err) {
        console.error("Update profile error:", err);
        
        // Handle Mongoose validation errors
        if (err.name === 'ValidationError') {
            const errors = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({
                success: false,
                message: errors.join(', ')
            });
        }
        
        res.status(500).json({ 
            success: false,
            message: "Internal Server Error" 
        });
    }
};

/**
 * Upload avatar to Cloudinary
 */
const uploadAvatars = async (req, res) => {
    try {
        const userId = req.result._id;
        
        if (!req.file) {
            return res.status(400).json({ 
                success: false,
                message: "Please select an image file to upload" 
            });
        }
        
        // Get current user
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        
        // Generate unique public_id
        const timestamp = Date.now();
        const publicId = `code-platform/avatars/${userId}_${timestamp}`;
        
        return new Promise((resolve) => {
            // Upload buffer directly to Cloudinary
            const uploadStream = cloudinary.uploader.upload_stream(
                {
                    public_id: publicId,
                    folder: 'code-platform/avatars',
                    resource_type: 'image',
                    transformation: [
                        { width: 400, height: 400, crop: 'fill', gravity: 'auto' },
                        { quality: 'auto:good' },
                        { format: 'webp' }
                    ]
                },
                async (error, result) => {
                    if (error) {
                        console.error('Cloudinary upload error:', error);
                        res.status(500).json({
                            success: false,
                            message: 'Failed to upload image to Cloudinary'
                        });
                        return resolve();
                    }
                    
                    try {
                        // Delete old avatar if it exists and is from Cloudinary
                        if (user.avatar && user.avatar.includes('res.cloudinary.com')) {
                            try {
                                const urlParts = user.avatar.split('/');
                                const uploadIndex = urlParts.indexOf('upload');
                                if (uploadIndex !== -1) {
                                    const publicIdWithVersion = urlParts.slice(uploadIndex + 2).join('/');
                                    const oldPublicId = publicIdWithVersion.split('.')[0];
                                    
                                    await cloudinary.uploader.destroy(oldPublicId);
                                }
                            } catch (deleteErr) {
                                console.log("Note: Could not delete old avatar:", deleteErr.message);
                            }
                        }
                        
                        // Update user with new avatar URL
                        const updatedUser = await User.findByIdAndUpdate(
                            userId,
                            { avatar: result.secure_url },
                            { new: true }
                        ).select('-password -resetPasswordToken -resetPasswordExpires');
                        
                        // Calculate fresh stats
                        const stats = await calculateUserStats(userId);
                        
                        // Format response
                        const userResponse = formatPrivateProfile(updatedUser, true);
                        userResponse.stats = stats;
                        
                        res.status(200).json({
                            success: true,
                            user: userResponse,
                            message: "Profile picture updated successfully"
                        });
                        resolve();
                        
                    } catch (dbError) {
                        console.error('Database update error:', dbError);
                        res.status(500).json({
                            success: false,
                            message: 'Failed to update user profile'
                        });
                        resolve();
                    }
                }
            );
            
            // Create a buffer stream and pipe the file buffer
            const bufferStream = new stream.PassThrough();
            bufferStream.end(req.file.buffer);
            bufferStream.pipe(uploadStream);
        });
        
    } catch (err) {
        console.error("Avatar upload error:", err);
        
        if (err.message && err.message.includes('File too large')) {
            return res.status(400).json({ 
                success: false,
                message: "File size must be less than 3MB" 
            });
        }
        
        if (err.message && err.message.includes('Only image files')) {
            return res.status(400).json({ 
                success: false,
                message: "Only image files (JPG, PNG, GIF, WebP) are allowed" 
            });
        }
        
        res.status(500).json({ 
            success: false,
            message: "Failed to upload profile picture" 
        });
    }
};

/**
 * Get user statistics
 */
const getUserStats = async (req, res) => {
    try {
        const userId = req.params.userId;
        
        const stats = await calculateUserStats(userId);
        
        // Get language usage statistics
        const languageStats = await Submission.aggregate([
            { $match: { userId: new mongoose.Types.ObjectId(userId) } },
            { $group: { _id: "$language", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);
        
        res.status(200).json({
            success: true,
            stats,
            languageStats,
            message: "Statistics fetched successfully"
        });
    } catch (err) {
        console.error("Get user stats error:", err);
        res.status(500).json({ 
            success: false,
            message: "Internal Server Error" 
        });
    }
};

/**
 * Get user submissions with pagination
 */
const getUserSubmissions = async (req, res) => {
    try {
        const userId = req.params.userId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        
        const submissions = await Submission.find({ userId })
            .populate('problemId', 'title difficulty')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        
        const total = await Submission.countDocuments({ userId });
        
        res.status(200).json({
            success: true,
            submissions,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            },
            message: "Submissions fetched successfully"
        });
    } catch (err) {
        console.error("Get user submissions error:", err);
        res.status(500).json({ 
            success: false,
            message: "Internal Server Error" 
        });
    }
};

/**
 * Get solved problems with details
 */
const getSolvedProblems = async (req, res) => {
    try {
        const userId = req.params.userId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ 
                success: false,
                message: "User not found" 
            });
        }
        
        // Get solved problems with pagination
        const solvedProblems = await Problem.find({
            _id: { $in: user.problemSolved }
        })
        .select('title difficulty tags')
        .sort({ difficulty: 1, title: 1 })
        .skip(skip)
        .limit(limit);
        
        // Get counts by difficulty
        const easyCount = await Problem.countDocuments({
            _id: { $in: user.problemSolved },
            difficulty: 'easy'
        });
        
        const mediumCount = await Problem.countDocuments({
            _id: { $in: user.problemSolved },
            difficulty: 'medium'
        });
        
        const hardCount = await Problem.countDocuments({
            _id: { $in: user.problemSolved },
            difficulty: 'hard'
        });
        
        const total = user.problemSolved.length;
        
        res.status(200).json({
            success: true,
            totalSolved: total,
            easySolved: easyCount,
            mediumSolved: mediumCount,
            hardSolved: hardCount,
            solvedProblems,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            },
            message: "Solved problems fetched successfully"
        });
    } catch (err) {
        console.error("Get solved problems error:", err);
        res.status(500).json({ 
            success: false,
            message: "Internal Server Error" 
        });
    }
};

/**
 * Get user activity timeline
 */
const getUserActivity = async (req, res) => {
    try {
        const userId = req.params.userId;
        const limit = parseInt(req.query.limit) || 20;
        
        const activities = await Submission.find({ userId })
            .populate('problemId', 'title difficulty')
            .select('status language runtime memory createdAt')
            .sort({ createdAt: -1 })
            .limit(limit);
        
        // Format activities
        const formattedActivities = activities.map(sub => ({
            type: 'submission',
            problem: sub.problemId?.title || 'Unknown Problem',
            difficulty: sub.problemId?.difficulty || 'unknown',
            status: sub.status,
            language: sub.language,
            runtime: sub.runtime,
            memory: sub.memory,
            time: sub.createdAt,
            message: `${sub.status === 'accepted' ? 'Solved' : 'Attempted'} ${sub.problemId?.title || 'a problem'}`
        }));
        
        res.status(200).json({
            success: true,
            activities: formattedActivities,
            message: "Activity timeline fetched successfully"
        });
    } catch (err) {
        console.error("Get user activity error:", err);
        res.status(500).json({ 
            success: false,
            message: "Internal Server Error" 
        });
    }
};

// ==================== EXPORTS ====================

const { getAllBadges } = require('../utils/achievements');

const getUserAchievements = async (req, res) => {
    try {
        const { userId } = req.params;
        const user = await User.findById(userId).select('achievements');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const allBadges = getAllBadges();
        const earnedSet = new Set(user.achievements || []);

        const badges = allBadges.map(b => ({
            ...b,
            earned: earnedSet.has(b.id)
        }));

        res.status(200).json({
            success: true,
            badges,
            earnedCount: earnedSet.size,
            totalCount: allBadges.length
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

module.exports = {
    getMyProfile,
    updateProfile,
    uploadAvatars,
    getUserStats,
    getUserSubmissions,
    getSolvedProblems,
    getUserActivity,
    getUserAchievements
};