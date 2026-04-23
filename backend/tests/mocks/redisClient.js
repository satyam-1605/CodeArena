const store = new Map();

const redisClient = {
    connect: jest.fn().mockResolvedValue(),
    set: jest.fn().mockImplementation((k, v) => { store.set(k, v); return Promise.resolve('OK'); }),
    get: jest.fn().mockImplementation((k) => Promise.resolve(store.get(k) ?? null)),
    del: jest.fn().mockImplementation((k) => { store.delete(k); return Promise.resolve(1); }),
    expireAt: jest.fn().mockResolvedValue(1),
    exists: jest.fn().mockImplementation((k) => Promise.resolve(store.has(k) ? 1 : 0)),
    on: jest.fn(),
    __store: store,
    __reset: () => store.clear()
};

module.exports = redisClient;
