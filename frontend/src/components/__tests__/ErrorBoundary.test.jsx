import React from 'react';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ErrorBoundary from '../ErrorBoundary';

function Boom({ shouldThrow }) {
    if (shouldThrow) throw new Error('kaboom!');
    return <div>child-ok</div>;
}

describe('<ErrorBoundary />', () => {
    let consoleError;
    beforeEach(() => {
        consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    });
    afterEach(() => { consoleError.mockRestore(); });

    test('renders children when no error', () => {
        render(
            <ErrorBoundary>
                <Boom shouldThrow={false} />
            </ErrorBoundary>
        );
        expect(screen.getByText('child-ok')).toBeInTheDocument();
    });

    test('renders fallback UI when child throws', () => {
        render(
            <ErrorBoundary>
                <Boom shouldThrow={true} />
            </ErrorBoundary>
        );
        expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
        expect(screen.getByText(/kaboom!/)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /go home/i })).toBeInTheDocument();
    });

    test('Go Home button is clickable (does not throw)', () => {
        render(
            <ErrorBoundary>
                <Boom shouldThrow={true} />
            </ErrorBoundary>
        );
        const goHome = screen.getByRole('button', { name: /go home/i });
        // jsdom does not implement navigation; we only verify the click handler runs.
        delete window.location;
        window.location = { href: '' };
        fireEvent.click(goHome);
        expect(window.location.href).toBe('/');
    });
});
