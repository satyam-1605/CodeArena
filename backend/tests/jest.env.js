// Runs before any module loads. Supplies fake env vars so modules
// that read env at require-time (Gemini, Cloudinary, OAuth) don't crash.
process.env.NODE_ENV = 'test';
process.env.JWT_KEY = 'test-jwt-key';
process.env.FRONTEND_URL = 'http://localhost:5173';
process.env.GEMINI_KEY = 'test-gemini-key';
process.env.GOOGLE_CLIENT_ID = 'test-google-id';
process.env.GOOGLE_CLIENT_SECRET = 'test-google-secret';
process.env.GITHUB_CLIENT_ID = 'test-github-id';
process.env.GITHUB_CLIENT_SECRET = 'test-github-secret';
process.env.CLOUDINARY_CLOUD_NAME = 'test-cloud';
process.env.CLOUDINARY_API_KEY = 'test-key';
process.env.CLOUDINARY_API_SECRET = 'test-secret';
process.env.EMAIL_USER = 'test@example.com';
process.env.EMAIL_APP_PASSWORD = 'test-app-password';
process.env.JUDGE0_KEY = 'test-judge0-key';
process.env.CORS_ORIGIN = 'http://localhost:5173';
