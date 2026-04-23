const jwt = require("jsonwebtoken");
const User = require("../models/user");
const redisClient = require("../config/redis");

// Attaches req.result if valid token present, otherwise just continues silently.
const optionalAuth = async (req, res, next) => {
    try {
        const { token } = req.cookies;
        if (!token) return next();

        const payload = jwt.verify(token, process.env.JWT_KEY);
        if (!payload?._id) return next();

        const blocked = await redisClient.exists(`token:${token}`);
        if (blocked) return next();

        const user = await User.findById(payload._id);
        if (user) req.result = user;
    } catch {
        // Silent fail — just skip attaching user
    }
    next();
};

module.exports = optionalAuth;
