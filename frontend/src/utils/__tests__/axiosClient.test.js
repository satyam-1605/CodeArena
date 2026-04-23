import { describe, test, expect } from 'vitest';
import axiosClient, { API_URL } from '../axiosClient';

describe('axiosClient', () => {
    test('exports API_URL as a string', () => {
        expect(typeof API_URL).toBe('string');
        expect(API_URL.length).toBeGreaterThan(0);
    });

    test('axios instance has withCredentials set', () => {
        expect(axiosClient.defaults.withCredentials).toBe(true);
    });

    test('axios instance baseURL matches API_URL', () => {
        expect(axiosClient.defaults.baseURL).toBe(API_URL);
    });

    test('default Content-Type is JSON', () => {
        expect(axiosClient.defaults.headers['Content-Type']).toBe('application/json');
    });
});
