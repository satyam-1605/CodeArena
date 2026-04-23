const validate = require('../src/utils/validator');

describe('validator', () => {
    const valid = {
        firstName: 'Alice',
        emailId: 'alice@example.com',
        password: 'Str0ng!Passw0rd'
    };

    test('accepts well-formed input', () => {
        expect(() => validate(valid)).not.toThrow();
    });

    test('rejects missing firstName', () => {
        const { firstName, ...rest } = valid;
        expect(() => validate(rest)).toThrow(/Field Missing/);
    });

    test('rejects missing emailId', () => {
        const { emailId, ...rest } = valid;
        expect(() => validate(rest)).toThrow(/Field Missing/);
    });

    test('rejects missing password', () => {
        const { password, ...rest } = valid;
        expect(() => validate(rest)).toThrow(/Field Missing/);
    });

    test('rejects invalid email', () => {
        expect(() => validate({ ...valid, emailId: 'not-an-email' })).toThrow(/Invalid Email/);
    });

    test('rejects weak password', () => {
        expect(() => validate({ ...valid, password: '123' })).toThrow(/Week password/);
    });

    test('rejects password without uppercase', () => {
        expect(() => validate({ ...valid, password: 'alllower1!' })).toThrow(/Week password/);
    });
});
