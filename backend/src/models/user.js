const mongoose = require('mongoose')
const { Schema } = mongoose;

const userSchema = new Schema({
    firstName: {
        type: String,
        required: true,
        minLength: 3,
        maxLength: 20,
    },
    lastName: {
        type: String,
        minLength: 3,
        maxLength: 20,
        required: false,

    },
    username: {
        type: String,
        unique: true,
        sparse: true,
        minLength: 3,
        maxLength: 30,
        match: /^[a-zA-Z0-9_]+$/,

    },

    emailId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        immutable: true
    },
    age: {
        type: Number,
        min: 5,
        max: 80,
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    avatar: {
        type: String,
        default: ''
    },
    bio: {
        type: String,
        maxLength: 500,
        default: ''
    },
    location: {
        type: String,
        default: ''
    },
    website: {
        type: String,
        default: ''
    },
    githubUrl: {
        type: String,
        default: ''
    },
    linkedinUrl: {
        type: String,
        default: ''
    },
    // Statistics (can be calculated on-the-fly or cached)
    stats: {
        easySolved: { type: Number, default: 0 },
        mediumSolved: { type: Number, default: 0 },
        hardSolved: { type: Number, default: 0 },
        totalSubmissions: { type: Number, default: 0 },
        acceptedSubmissions: { type: Number, default: 0 },
        rank: { type: Number, default: 0 },
        streak: { type: Number, default: 0 },
        lastActive: { type: Date, default: Date.now },
        contestRating: { type: Number, default: 1200 },
        gameStats: {
            wins: { type: Number, default: 0 },
            played: { type: Number, default: 0 }
        }
    },
    interviewHistory: [{
        type: Schema.Types.ObjectId,
        ref: 'InterviewSession'
    }],
    problemSolved: {
        type: [{
            type: Schema.Types.ObjectId,
            ref: 'problem'
        }],
        default: []

    },
    bookmarkedProblems: {
        type: [{
            type: Schema.Types.ObjectId,
            ref: 'problem'
        }],
        default: []
    },
    password: {
        type: String,
        required: function () {
            return this.authProvider?.includes("local");
        },
        select: false,
    },
    authProvider: {
        type: [String],
        enum: ['local', 'google', 'github'],
        default: ['local']
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true,
    },

    githubId: {
        type: String,
        unique: true,
        sparse: true,
    },

    resetPasswordToken: {
        type: String,
        select: false,
    },
    resetPasswordExpires: {
        type: Date,
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    verificationToken: {
        type: String,
        select: false,
    },
    verificationExpires: {
        type: Date,
    },
    achievements: {
        type: [String],
        default: []
    },
}, {
    timestamps: true
});


userSchema.post('findOneAndDelete', async function (userInfo) {
    if (userInfo) {
        await mongoose.model('submission').deleteMany({ userId: userInfo._id });
        if (userInfo.interviewHistory && userInfo.interviewHistory.length > 0) {
            await mongoose.model('InterviewSession').deleteMany({ _id: { $in: userInfo.interviewHistory } });
        }
    }
});



const User = mongoose.model("user", userSchema);
module.exports = User;