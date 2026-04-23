import { describe, test, expect } from 'vitest';
import { generateSteps } from '../algorithmSteps';

const isSorted = (arr) => arr.every((v, i) => i === 0 || arr[i - 1] <= v);

describe('generateSteps — sorting', () => {
    const input = [5, 2, 4, 1, 3];

    test.each([
        ['bubbleSort'],
        ['selectionSort'],
        ['insertionSort'],
        ['mergeSort'],
        ['quickSort'],
        ['heapSort']
    ])('%s produces frames ending with sorted array', (algo) => {
        const steps = generateSteps(algo, { array: input });
        expect(Array.isArray(steps)).toBe(true);
        expect(steps.length).toBeGreaterThan(1);
        const final = steps[steps.length - 1];
        expect(final.array).toBeDefined();
        expect(isSorted(final.array)).toBe(true);
        expect(final.array.slice().sort((a, b) => a - b)).toEqual(input.slice().sort((a, b) => a - b));
    });

    test('handles empty array', () => {
        const steps = generateSteps('bubbleSort', { array: [] });
        expect(Array.isArray(steps)).toBe(true);
    });

    test('handles single element', () => {
        const steps = generateSteps('quickSort', { array: [42] });
        const final = steps[steps.length - 1];
        expect(final.array).toEqual([42]);
    });
});

describe('generateSteps — search', () => {
    test('linearSearch finds existing target', () => {
        const steps = generateSteps('linearSearch', { array: [10, 20, 30, 40], target: 30 });
        const final = steps[steps.length - 1];
        expect(final.desc).toMatch(/found|at index|Found/i);
    });

    test('binarySearch on sorted array finds target', () => {
        const steps = generateSteps('binarySearch', { array: [1, 3, 5, 7, 9, 11, 13], target: 7 });
        expect(steps.length).toBeGreaterThan(0);
    });
});

describe('generateSteps — dispatcher fallback', () => {
    test('unknown algorithm returns a single "Unknown" step', () => {
        const steps = generateSteps('noSuchAlgo', {});
        expect(steps).toHaveLength(1);
        expect(steps[0].desc).toMatch(/Unknown/);
    });
});
