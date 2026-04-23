# CodeArena

A full-stack competitive programming platform — solve DSA problems, compete in contests, battle others in real-time, practice mock interviews with AI, and visualize algorithms step by step.

## ✨ Features

- **Problem Solving** — Monaco editor, 8 languages (C++, C, Java, JavaScript, Python, Go, Rust, TypeScript) powered by Judge0
- **Contests** — Timed competitions with live leaderboards and scoring
- **Multiplayer Battles** — Real-time 1v1/group coding with Socket.IO, first-to-solve wins
- **AI Interviewer** — Gemini-powered mock interviews with voice/text input and auto-scoring
- **AI Doubt Assistant** — Per-problem chatbot for hints and explanations
- **DSA Visualizer** — D3.js animations for sorting, searching, graph, tree, pathfinding algorithms
- **Admin Panel** — Create/update/delete problems, manage contests, upload video editorials
- **Profile & Stats** — Submission history, streak tracking, rank progression, solved problems breakdown
- **Bookmarks** — Save problems to revisit later
- **Custom Test Input** — Run code against your own input to debug
- **OAuth** — Sign in with Google or GitHub
- **Password Reset** — Email-based recovery flow

## 🧱 Tech Stack

**Backend:** Node.js, Express 5, MongoDB (Mongoose), Redis, Socket.IO, Judge0, Cloudinary, Gemini AI, Passport.js (Google/GitHub OAuth), Nodemailer

**Frontend:** React 18, Vite 7, Tailwind CSS 4, Redux Toolkit, Monaco Editor, D3.js, Three.js (landing), Framer Motion, shadcn/ui, Sonner

## 📋 Prerequisites

- **Node.js** ≥ 18
- **MongoDB** (local or Atlas)
- **Redis** (local or cloud — used for token blacklisting and rate limiting)
- **Judge0** running at `localhost:2358` (or configure the URL in `backend/src/utils/ProblemUtility.js`)
- **Cloudinary** account (for avatar + video uploads)
- **Gemini API key** (for AI features)
- **Gmail account** with app password (for password reset emails)
- **Google / GitHub OAuth credentials** (optional — for social login)

## ⚙️ Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd CodeArena

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Environment variables

#### Backend — create `backend/.env`:

```env
PORT=3000
DB_CONNECT_STRING=mongodb+srv://user:password@cluster.mongodb.net/codearena
REDIS_PASS=your_redis_password
JWT_KEY=your_jwt_secret_min_32_chars
FRONTEND_URL=http://localhost:5173

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Gemini
GEMINI_KEY=your_gemini_api_key

# Email (Gmail app password)
EMAIL_USER=your_email@gmail.com
EMAIL_APP_PASSWORD=your_16_char_app_password

# OAuth (optional)
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
```

Also update Redis host/port in `backend/src/config/redis.js` if you're not using Redis Labs.

#### Frontend — create `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000
VITE_SOCKET_URL=http://localhost:3000
```

### 3. Run Judge0

Self-host via Docker:
```bash
docker run -d -p 2358:2358 judge0/judge0:latest
```
(Or use Judge0 CE on RapidAPI and update the URL/headers in `ProblemUtility.js`.)

### 4. Start the servers

```bash
# Backend
cd backend
npm run dev         # Runs on http://localhost:3000

# Frontend (new terminal)
cd frontend
npm run dev         # Runs on http://localhost:5173
```

### 5. Create an admin user

1. Sign up via the UI at `http://localhost:5173/signup`
2. Manually update your user's `role` to `"admin"` in MongoDB:
   ```js
   db.users.updateOne({ emailId: "your@email.com" }, { $set: { role: "admin" } })
   ```
3. Log out and log back in

### 6. Seed example problems (optional)

```bash
cd backend
node seed/seedProblems.js
```

This loads 10 sample DSA problems (Two Sum, Fibonacci, etc.) with solutions and test cases.

## 📁 Project Structure

```
CodeArena/
├── backend/
│   ├── src/
│   │   ├── config/         # DB, Redis, Passport (OAuth)
│   │   ├── controllers/    # Route handlers (auth, problems, contests, AI, etc.)
│   │   ├── middleware/     # JWT auth, admin guard, rate limiter, multer
│   │   ├── models/         # Mongoose schemas (User, Problem, Contest, etc.)
│   │   ├── routes/         # Express routers
│   │   ├── services/       # Gemini AI, Socket.IO
│   │   ├── utils/          # Judge0 client, email, validators
│   │   └── index.js        # Server entry
│   └── seed/               # Database seed scripts
│
└── frontend/
    ├── src/
    │   ├── Pages/          # Route-level pages (lazy-loaded)
    │   ├── components/     # Shared components (Navbar, MarkdownText, etc.)
    │   ├── hooks/          # useSocket, useCountdown, useSpeechRecognition
    │   ├── store/          # Redux slices (game, contest)
    │   ├── utils/          # axios client, algorithm step generators
    │   ├── assets/         # Icons, images
    │   └── App.jsx
    └── vite.config.js
```

## 🗺️ API Routes (highlights)

| Route | Method | Auth | Purpose |
|---|---|---|---|
| `/user/register`, `/user/login`, `/user/logout` | POST | mixed | Auth |
| `/user/google`, `/user/github` | GET | — | OAuth start |
| `/problem/getAllProblem` | GET | user | List problems |
| `/problem/problemById/:id` | GET | user | Get problem |
| `/problem/create`, `/problem/update/:id`, `/problem/delete/:id` | POST/PUT/DELETE | admin | Problem CRUD |
| `/problem/bookmark/:problemId` | POST | user | Toggle bookmark |
| `/problem/bookmarks` | GET | user | List bookmarked |
| `/submission/run/:id`, `/submission/submit/:id` | POST | user | Run/submit code |
| `/submission/run-custom` | POST | user | Run with custom input |
| `/api/contests/*` | various | mixed | Contest CRUD + register |
| `/api/rooms/*` | various | user | Multiplayer game rooms |
| `/api/interviews/*` | various | user | AI interview sessions |
| `/api/dsa/algorithms`, `/api/dsa/generate` | GET | — | DSA visualizer data |
| `/ai/chat` | POST | user | AI doubt assistant |
| `/profile/me`, `/profile/update`, `/profile/upload-avatar` | various | user | Profile management |

## 🚀 Deployment Notes

- Set `VITE_API_URL` in frontend `.env` to your deployed backend URL
- Set `FRONTEND_URL` in backend `.env` to your deployed frontend URL (for OAuth redirects and CORS)
- Whitelist your deployment IP in MongoDB Atlas Network Access
- Update `CORS origin` in `backend/src/index.js` to your frontend URL
- Consider hosting Judge0 on a separate instance for production scale

## 📝 License

ISC
