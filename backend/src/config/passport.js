// config/passport.js
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("../models/user");
const GitHubStrategy = require("passport-github2").Strategy;

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "/user/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // 1️⃣ Extract Google data safely
        const email = profile.emails?.[0]?.value;
        if (!email) {
          return done(
            new Error("Google account does not provide email"),
            null
          );
        }
        const fullName = profile.displayName || "";
        const [firstName, ...lastNameArr] = fullName.split(" ");
        const lastName = lastNameArr.join(" ");

        // 2️⃣ Check if user already exists
        let user = await User.findOne({
          $or: [
            { googleId: profile.id },
            { emailId: email },
          ],
        }).select("+password");

        // 3️⃣ If user exists → link Google if needed
        if (user) {
          if (!user.googleId) {
            user.googleId = profile.id;
            
             if (!user.avatar && profile.photos?.[0]?.value) {
            user.avatar = profile.photos[0].value;
        }
            await user.save();
          }
          return done(null, user);
        }

        // 4️⃣ Create new Google user
        user = await User.create({
          firstName: firstName || "User",
          lastName: lastName || "",
          emailId: email,
          googleId: profile.id,
          authProvider: "google",
          avatar: profile.photos?.[0]?.value,
          role: "user",
          isVerified: true, // OAuth emails are pre-verified
        });

        return done(null, user);
      } catch (error) {
        return done(error, null);
      }
    }
  )
);


passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: "/user/github/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email =
          profile.emails && profile.emails[0]
            ? profile.emails[0].value
            : null;

        let user = await User.findOne({
          $or: [
            { githubId: profile.id },
            email ? { emailId: email } : {},
          ],
        });

        if (user) {
          if (!user.githubId) {
            user.githubId = profile.id;
              if (!user.avatar && profile.photos?.[0]?.value) {
            user.avatar = profile.photos[0].value;
        }
            await user.save();
          }
          return done(null, user);
        }

        user = await User.create({
          firstName: profile.username || "GitHub",
          emailId: email || `${profile.username}@github.com`,
          githubId: profile.id,
          authProvider: "github",
          avatar: profile.photos?.[0]?.value,
          role: "user",
          isVerified: true, // OAuth emails are pre-verified
        });

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);