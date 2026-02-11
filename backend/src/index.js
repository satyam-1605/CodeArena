const express = require('express')
const app = express();
require('dotenv').config();
const main = require('./config/db');
const cookieParser = require('cookie-parser');
const authRouter=require("./routes/userAuth"); 
const redisClient= require("./config/redis")
const problemRouter= require("./routes/problemCreator")
const submitRouter = require("./routes/submit")
const aiRouter = require("./routes/aiChatting");
const videoRouter = require("./routes/videoCreator");
const profileRouter = require("./routes/profile");
const cors= require('cors')
const passport = require('passport');
require('./config/passport');

app.use(cors({
    origin: 'http://localhost:5174',
    credentials: true 
}))

app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

app.use('/user',authRouter);
app.use('/problem',problemRouter);
app.use('/submission',submitRouter);
app.use('/ai',aiRouter);
app.use("/video",videoRouter);
app.use('/profile', profileRouter);

const InitalizeConnection = async ()=>{
  
  try{
      await Promise.all([main(),redisClient.connect()]);
      console.log("DB connected");

      app.listen(process.env.PORT, ()=>{
         console.log("Server listening at port number:"+ process.env.PORT);
     })
  }
  catch(err){
      console.log("Error:"+err);
  }
}
InitalizeConnection();


