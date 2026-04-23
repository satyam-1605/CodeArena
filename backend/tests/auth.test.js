jest.mock('../src/config/redis', () => require('./mocks/redisClient'));
jest.mock('../src/config/passport', () => require('./mocks/passport'));
jest.mock('../src/utils/sendEmail', () => require('./mocks/sendEmail'));

process.env.JWT_KEY = 'test-jwt-key';
process.env.FRONTEND_URL = 'http://localhost:5173';

const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/user');
const { connectDB, disconnectDB, clearDB } = require('./setup');

beforeAll(async () => { await connectDB(); });
afterAll(async () => { await disconnectDB(); });
afterEach(async () => { await clearDB(); });

const validUser = {
    firstName: 'Alice',
    emailId: 'alice@example.com',
    password: 'Str0ng!Passw0rd'
};

describe('POST /user/register', () => {
    test('registers a new user and returns 201', async () => {
        const res = await request(app).post('/user/register').send(validUser);
        expect(res.status).toBe(201);
        expect(res.body.emailId).toBe(validUser.emailId);

        const saved = await User.findOne({ emailId: validUser.emailId });
        expect(saved).toBeTruthy();
        expect(saved.isVerified).toBe(false);
    });

    test('rejects duplicate email', async () => {
        await request(app).post('/user/register').send(validUser);
        const res = await request(app).post('/user/register').send(validUser);
        expect(res.status).toBe(400);
    });

    test('rejects weak password', async () => {
        const res = await request(app).post('/user/register').send({ ...validUser, password: '123' });
        expect(res.status).toBe(400);
    });

    test('rejects invalid email', async () => {
        const res = await request(app).post('/user/register').send({ ...validUser, emailId: 'nope' });
        expect(res.status).toBe(400);
    });
});

describe('POST /user/login', () => {
    test('blocks login for unverified user', async () => {
        await request(app).post('/user/register').send(validUser);
        const res = await request(app).post('/user/login').send({
            emailId: validUser.emailId,
            password: validUser.password
        });
        expect(res.status).toBe(403);
        expect(res.body.needsVerification).toBe(true);
    });

    test('allows login after email verification', async () => {
        await request(app).post('/user/register').send(validUser);
        await User.updateOne({ emailId: validUser.emailId }, { isVerified: true });

        const res = await request(app).post('/user/login').send({
            emailId: validUser.emailId,
            password: validUser.password
        });
        expect(res.status).toBe(201);
        expect(res.body.user.emailId).toBe(validUser.emailId);
        expect(res.headers['set-cookie']).toBeDefined();
        expect(res.headers['set-cookie'][0]).toMatch(/token=/);
    });

    test('rejects wrong password', async () => {
        await request(app).post('/user/register').send(validUser);
        await User.updateOne({ emailId: validUser.emailId }, { isVerified: true });

        const res = await request(app).post('/user/login').send({
            emailId: validUser.emailId,
            password: 'WrongPass123!'
        });
        expect(res.status).toBe(401);
    });

    test('rejects unknown email', async () => {
        const res = await request(app).post('/user/login').send({
            emailId: 'ghost@example.com',
            password: 'anything1!A'
        });
        expect(res.status).toBe(401);
    });

    test('rejects missing fields', async () => {
        const res = await request(app).post('/user/login').send({ emailId: 'a@b.co' });
        expect(res.status).toBe(401);
    });
});

describe('GET /user/verify-email/:token', () => {
    test('marks user as verified with valid token', async () => {
        const crypto = require('crypto');
        const raw = crypto.randomBytes(32).toString('hex');
        const hash = crypto.createHash('sha256').update(raw).digest('hex');

        await User.create({
            ...validUser,
            password: 'hashed',
            verificationToken: hash,
            verificationExpires: Date.now() + 3600_000
        });

        const res = await request(app).get(`/user/verify-email/${raw}`);
        expect(res.status).toBe(200);

        const after = await User.findOne({ emailId: validUser.emailId });
        expect(after.isVerified).toBe(true);
    });

    test('rejects invalid token', async () => {
        const res = await request(app).get('/user/verify-email/badtoken');
        expect(res.status).toBe(400);
    });
});
