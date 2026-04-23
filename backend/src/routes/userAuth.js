const express = require('express');

const  authRouter = express.Router();
const {register, login, logout,adminRegister,deleteProfile,forgotPassword,resetPassword,verifyEmail,resendVerification}= require("../controllers/userAuthent")
const userMiddleware=require('../middleware/userMiddleware')
const adminMiddleware= require('../middleware/adminMiddleware')
const passport = require('passport');
const jwt = require('jsonwebtoken');

authRouter.post('/register',register);
authRouter.post('/login',login);
authRouter.post('/logout',userMiddleware,logout);
// authRouter.post('getProfile',getProfile);
authRouter.post('/admin/register',adminMiddleware,adminRegister);
authRouter.delete('/deleteProfile',userMiddleware,deleteProfile);
authRouter.post('/forgot-password',forgotPassword);
authRouter.post('/reset-password/:token',resetPassword);
authRouter.get('/verify-email/:token',verifyEmail);
authRouter.post('/resend-verification',resendVerification);
authRouter.get('/check',userMiddleware,(req,res)=>{
    const reply={
      firstName  : req.result.firstName,
        emailId  : req.result.emailId,
            _id  : req.result._id,
            role : req.result.role
    }
    res.status(200).json({
        user:reply,
        message:"Valid User"
    })
});
authRouter.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"],
  })
);

authRouter.get(
  "/google/callback",
  passport.authenticate("google", { session: false }),
  (req, res) => {
    const token = jwt.sign(
      {
        _id: req.user._id,
        emailId: req.user.emailId,
        role: req.user.role,
      },
      process.env.JWT_KEY,
      { expiresIn: 7 * 60 * 60 }
    );

    // SAME behavior as local login
    res.cookie("token", token, {
      maxAge: 7 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "lax",
    });

    res.redirect(process.env.FRONTEND_URL);
  }
);

/* START GITHUB LOGIN */
authRouter.get(
  "/github",
  passport.authenticate("github", { scope: ["user:email"] })
);

/* GITHUB CALLBACK */
authRouter.get(
  "/github/callback",
  passport.authenticate("github", { session: false }),
  (req, res) => {
    const token = jwt.sign(
      {
        _id: req.user._id,
        emailId: req.user.emailId,
        role: req.user.role,
      },
      process.env.JWT_KEY,
      { expiresIn: 7 * 60 * 60 }
    );

    res.cookie("token", token, {
      maxAge: 7 * 60 * 60 * 1000,
      httpOnly: true,
      sameSite: "lax",
    });

    res.redirect(process.env.FRONTEND_URL);
  }
);








module.exports= authRouter;