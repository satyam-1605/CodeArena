module.exports = {
    testEnvironment: 'node',
    testMatch: ['**/tests/**/*.test.js'],
    setupFiles: ['<rootDir>/tests/jest.env.js'],
    testTimeout: 30000,
    verbose: true,
    forceExit: true,
    clearMocks: true,
    coveragePathIgnorePatterns: ['/node_modules/', '/tests/'],
    collectCoverageFrom: [
        'src/utils/**/*.js',
        'src/controllers/**/*.js',
        '!src/**/*.test.js'
    ]
};
