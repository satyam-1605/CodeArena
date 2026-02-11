const express = require('express');
const userMiddleware = require('../middleware/userMiddleware');
const submitRouter = express.Router();
const {SubmitCode,runCode}=require('../controllers/userSubmission')
const submitCodeRateLimiter = require('../middleware/submitCodeRateLimiter')

submitRouter.post("/submit/:id",userMiddleware,submitCodeRateLimiter,SubmitCode);
submitRouter.post("/run/:id",userMiddleware,runCode)

module.exports= submitRouter;