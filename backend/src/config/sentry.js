const Sentry = require('@sentry/node');

let initialized = false;

function initSentry() {
    if (initialized) return Sentry;
    if (!process.env.SENTRY_DSN) return Sentry;

    Sentry.init({
        dsn: process.env.SENTRY_DSN,
        environment: process.env.NODE_ENV || 'development',
        tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE || 0.1),
        // Don't send errors in test runs.
        enabled: process.env.NODE_ENV !== 'test'
    });
    initialized = true;
    return Sentry;
}

module.exports = { initSentry, Sentry };
