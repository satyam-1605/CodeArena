
const redisClient = require("../config/redis")
const User= require("../models/user")
const validate =require('../utils/validator')
const bcrypt= require('bcrypt')
const jwt = require('jsonwebtoken');
// const submission = require("../models/submission");

const sendEmail = require("../utils/sendEmail");
const crypto = require("crypto");


const register= async (req,res)=>{
    try{

      validate(req.body);

      const {firstName, emailId, password}= req.body;

      req.body.password = await bcrypt.hash(password,10);
      req.body.role='user'

      // Generate email verification token
      const verificationRaw = crypto.randomBytes(32).toString('hex');
      const verificationHash = crypto.createHash('sha256').update(verificationRaw).digest('hex');
      req.body.verificationToken = verificationHash;
      req.body.verificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
      req.body.isVerified = false;

      const user= await User.create(req.body)

      // Send verification email
      const verifyLink = `${process.env.FRONTEND_URL}/verify-email/${verificationRaw}`;
      try {
        await sendEmail({
          to: user.emailId,
          subject: 'Verify your CodeArena account',
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
              <h2 style="color: #6366f1;">Welcome to CodeArena, ${firstName}!</h2>
              <p>Please verify your email address to activate your account.</p>
              <p><a href="${verifyLink}" style="display:inline-block;padding:12px 24px;background:#6366f1;color:white;text-decoration:none;border-radius:8px;margin:16px 0;">Verify Email</a></p>
              <p style="color:#666;font-size:12px;">Or copy this link: ${verifyLink}</p>
              <p style="color:#999;font-size:12px;">This link expires in 24 hours. If you didn't create an account, ignore this email.</p>
            </div>
          `
        });
      } catch (emailErr) {
        console.error('Failed to send verification email:', emailErr);
      }

      res.status(201).json({
        message: "Registered successfully. Please check your email to verify your account before logging in.",
        emailId: user.emailId
      })
    }
    catch(err){
        res.status(400).send("Error:"+err);
    }
}

const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      verificationToken: hashedToken,
      verificationExpires: { $gt: Date.now() }
    }).select('+verificationToken');

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired verification link' });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationExpires = undefined;
    await user.save();

    res.status(200).json({ message: 'Email verified successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Verification failed' });
  }
};

const resendVerification = async (req, res) => {
  try {
    const { emailId } = req.body;
    const user = await User.findOne({ emailId });

    // Don't reveal if user exists
    if (!user || user.isVerified) {
      return res.status(200).json({ message: 'If an unverified account exists, a new verification email was sent.' });
    }

    const verificationRaw = crypto.randomBytes(32).toString('hex');
    const verificationHash = crypto.createHash('sha256').update(verificationRaw).digest('hex');
    user.verificationToken = verificationHash;
    user.verificationExpires = Date.now() + 24 * 60 * 60 * 1000;
    await user.save();

    const verifyLink = `${process.env.FRONTEND_URL}/verify-email/${verificationRaw}`;
    await sendEmail({
      to: user.emailId,
      subject: 'Verify your CodeArena account',
      html: `<p>Click to verify: <a href="${verifyLink}">${verifyLink}</a></p><p>Expires in 24 hours.</p>`
    });

    res.status(200).json({ message: 'Verification email sent.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to send email' });
  }
};

const login = async (req,res)=>{
    try{
        const {emailId, password}=req.body;

        
        if(!emailId)
            throw new Error("Invalid Credentials")
        if(!password)
            throw new Error("Invalid Credentials")

        const user =await User.findOne({emailId}).select('+password');

       

        if (!user || !user.password) {
         return res.status(401).json({ message: "Invalid Credentials" });
       }

       const match= await bcrypt.compare(password,user.password)

       if(!match)
        throw new Error("Invalid Credentials");

       // Block login if email not verified (only for local accounts)
       if (user.authProvider?.includes('local') && !user.isVerified) {
         return res.status(403).json({
           message: "Please verify your email before logging in.",
           needsVerification: true,
           emailId: user.emailId
         });
       }


       const reply= {
        firstName : user.firstName,
          emailId : user.emailId,
              _id : user._id,
            role : user.role

       }

       const token =jwt.sign({_id:user._id , emailId:emailId,role:user.role},process.env.JWT_KEY,{expiresIn: 7*60*60});
       res.cookie('token',token,{maxAge:7*60*60*1000, httpOnly:true, sameSite:'lax'});

       res.status(201).json({
        user:reply,
        message:"Login Successfully"
       })


    }
    catch(err){
       res.status(401).send("Error:"+err);
    }
}


const logout = async (req,res)=>{
    try{
     const {token}=req.cookies;
     const payload = jwt.decode(token);

     await redisClient.set(`token:${token}`,'Blocked');
     await redisClient.expireAt(`token:${token}`,payload.exp);

     res.cookie("token",null,{expires: new Date(Date.now())});
     res.send("logged Out Successfully");

    }
    catch(err){
       res.status(503).send("Error:"+err)
    }
}


const adminRegister = async(req,res)=>{

    try{

      validate(req.body);

      const {firstName, emailId, password}= req.body;

      req.body.password = await bcrypt.hash(password,10);
    
       
      const user= await User.create(req.body)
      const token =jwt.sign({_id:user._id , emailId:emailId, role:user.role},process.env.JWT_KEY,{expiresIn: 7*60*60});
      res.cookie('token',token,{maxAge:7*60*60*1000, httpOnly:true, sameSite:'lax'});
      res.status(201).send("User Registered Successfully")
    
    
    }
    catch(err){
        res.status(400).send("Error:"+err);
    }

}

const deleteProfile = async(req,res)=>{
    try{
      const userId = req.result._id;
      //userSchema delete
      await User.findByIdAndDelete(userId);
      //submission se bhi delete karo
      //await Submission.deleteMany({userId})
       
       res.status(200).send("Deleted Successfully")
    }
    catch(err){
        res.status(500).send("Internal Server Error")
    }
}
const forgotPassword = async (req, res) => {
    try {
      const { email } = req.body;
  
      const user = await User.findOne({ emailId: email }).select("+password");
  
      if (user) {
        const resetToken = crypto.randomBytes(32).toString("hex");
  
        const hashedToken = crypto
          .createHash("sha256")
          .update(resetToken)
          .digest("hex");
  
        user.resetPasswordToken = hashedToken;
        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
  
        await user.save();
  
        const resetLink = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
  
        await sendEmail({
          to: user.emailId,
          subject: "Reset your password",
          html: `
            <p>You requested a password reset.</p>
            <a href="${resetLink}">${resetLink}</a>
            <p>This link expires in 15 minutes.</p>
          `,
        });
      }
  
      res.status(200).json({
        message: "If an account exists, a reset link has been sent.",
      });
    } catch (err) {
      res.status(500).json({ message: "Something went wrong" });
    }
  };


  const resetPassword = async (req, res) => {
  try {
    // ✅ FIXED
    const { token } = req.params;
    const { password } = req.body;

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select("+password");

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired token",
      });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.status(200).json({
      message: "Password reset successful",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Something went wrong",
    });
  }
};


module.exports= {register, login, logout,adminRegister,deleteProfile,forgotPassword,resetPassword,verifyEmail,resendVerification};