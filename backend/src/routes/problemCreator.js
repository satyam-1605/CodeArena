const express = require('express');
const adminMiddleware = require('../middleware/adminMiddleware');
const problemRouter= express.Router();
const {createProblem , updateProblem,deleteProblem,getProblemById,getAllProblem,solvedAllProblembyUser,submittedProblem,toggleBookmark,getBookmarkedProblems}= require("../controllers/userProblem")
const userMiddleware = require("../middleware/userMiddleware")



problemRouter.post("/create",adminMiddleware,createProblem);
problemRouter.put("/update/:id",adminMiddleware,updateProblem);
problemRouter.delete("/delete/:id",adminMiddleware,deleteProblem);

problemRouter.get("/problemById/:id",userMiddleware,getProblemById);
problemRouter.get("/getAllProblem",userMiddleware,getAllProblem);
problemRouter.get("/problemSolvedByUser",userMiddleware,solvedAllProblembyUser);
problemRouter.get("/submittedProblem/:pid",userMiddleware,submittedProblem)
problemRouter.post("/bookmark/:problemId",userMiddleware,toggleBookmark)
problemRouter.get("/bookmarks",userMiddleware,getBookmarkedProblems)


module.exports= problemRouter;