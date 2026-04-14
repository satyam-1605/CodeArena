import React from 'react';

const WebGLFallback = () => {
    return (
        <div className="absolute inset-0 overflow-hidden">
            {/* Animated gradient orbs */}
            <div
                className="absolute w-[600px] h-[600px] rounded-full opacity-20 blur-[120px]"
                style={{
                    top: '10%',
                    left: '20%',
                    background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)',
                    animation: 'float 8s ease-in-out infinite'
                }}
            />
            <div
                className="absolute w-[500px] h-[500px] rounded-full opacity-15 blur-[100px]"
                style={{
                    top: '30%',
                    right: '15%',
                    background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)',
                    animation: 'float 10s ease-in-out infinite reverse'
                }}
            />
            <div
                className="absolute w-[400px] h-[400px] rounded-full opacity-10 blur-[80px]"
                style={{
                    bottom: '10%',
                    left: '40%',
                    background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)',
                    animation: 'float 12s ease-in-out infinite'
                }}
            />
        </div>
    );
};

export default WebGLFallback;
