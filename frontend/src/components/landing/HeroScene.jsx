import React from 'react';
import { Canvas } from '@react-three/fiber';
import NodeGraph from './three/NodeGraph';
import ParticleField from './three/ParticleField';
import { useMobileDetect } from '../../hooks/useMobileDetect';

const HeroScene = () => {
    const isMobile = useMobileDetect();

    return (
        <Canvas
            dpr={[1, isMobile ? 1.5 : 2]}
            gl={{
                antialias: false,
                alpha: true,
                powerPreference: 'high-performance',
                stencil: false,
                depth: true
            }}
            camera={{ fov: 60, position: [0, 0, 6], near: 0.1, far: 50 }}
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none'
            }}
        >
            <ambientLight intensity={0.5} />
            <pointLight position={[5, 5, 5]} intensity={0.8} color="#60a5fa" />

            <NodeGraph nodeCount={isMobile ? 12 : 25} />
            <ParticleField count={isMobile ? 150 : 500} />
        </Canvas>
    );
};

export default HeroScene;
