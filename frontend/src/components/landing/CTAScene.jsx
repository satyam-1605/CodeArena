import React from 'react';
import { Canvas } from '@react-three/fiber';
import OrbitRing from './three/OrbitRing';

const CTAScene = () => {
    return (
        <Canvas
            dpr={[1, 2]}
            gl={{
                antialias: false,
                alpha: true,
                powerPreference: 'high-performance',
                stencil: false,
                depth: true
            }}
            camera={{ fov: 50, position: [0, 0, 6], near: 0.1, far: 50 }}
            style={{ width: '100%', height: '100%' }}
        >
            <ambientLight intensity={0.4} />
            <pointLight position={[3, 3, 3]} intensity={0.6} color="#a78bfa" />
            <OrbitRing />
        </Canvas>
    );
};

export default CTAScene;
