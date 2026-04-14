import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const OrbitRing = () => {
    const torusRef = useRef();
    const orb1Ref = useRef();
    const orb2Ref = useRef();
    const orb3Ref = useRef();

    useFrame((state) => {
        const t = state.clock.elapsedTime;

        if (torusRef.current) {
            torusRef.current.rotation.x = t * 0.15;
            torusRef.current.rotation.y = t * 0.1;
        }

        // Orbit 3 spheres at different speeds and radii
        const orbits = [
            { ref: orb1Ref, speed: 0.8, radius: 2.3, yOffset: 0 },
            { ref: orb2Ref, speed: 1.2, radius: 2.1, yOffset: 0.5 },
            { ref: orb3Ref, speed: 0.5, radius: 2.5, yOffset: -0.3 }
        ];

        for (const orb of orbits) {
            if (orb.ref.current) {
                orb.ref.current.position.x = Math.cos(t * orb.speed) * orb.radius;
                orb.ref.current.position.z = Math.sin(t * orb.speed) * orb.radius;
                orb.ref.current.position.y = Math.sin(t * orb.speed * 0.5) * orb.yOffset;
            }
        }
    });

    return (
        <group>
            {/* Torus ring */}
            <mesh ref={torusRef}>
                <torusGeometry args={[2, 0.04, 16, 100]} />
                <meshStandardMaterial
                    color="#8b5cf6"
                    emissive="#8b5cf6"
                    emissiveIntensity={0.5}
                    roughness={0.3}
                    metalness={0.8}
                />
            </mesh>

            {/* Orbiting spheres */}
            <mesh ref={orb1Ref}>
                <sphereGeometry args={[0.08, 16, 16]} />
                <meshStandardMaterial color="#3b82f6" emissive="#3b82f6" emissiveIntensity={0.8} />
            </mesh>
            <mesh ref={orb2Ref}>
                <sphereGeometry args={[0.06, 16, 16]} />
                <meshStandardMaterial color="#6366f1" emissive="#6366f1" emissiveIntensity={0.8} />
            </mesh>
            <mesh ref={orb3Ref}>
                <sphereGeometry args={[0.1, 16, 16]} />
                <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={0.6} />
            </mesh>
        </group>
    );
};

export default OrbitRing;
