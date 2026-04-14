import React, { useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const NODE_COUNT = 25;
const EDGE_PROBABILITY = 0.15;

const NodeGraph = ({ nodeCount = NODE_COUNT }) => {
    const groupRef = useRef();
    const { pointer } = useThree();

    // Generate node positions and edges once
    const { positions, edges, sphereGeo, nodeMaterial, lineMaterial } = useMemo(() => {
        const pos = [];
        for (let i = 0; i < nodeCount; i++) {
            pos.push(new THREE.Vector3(
                (Math.random() - 0.5) * 6,
                (Math.random() - 0.5) * 4,
                (Math.random() - 0.5) * 4
            ));
        }

        const edg = [];
        for (let i = 0; i < nodeCount; i++) {
            for (let j = i + 1; j < nodeCount; j++) {
                const dist = pos[i].distanceTo(pos[j]);
                if (dist < 2.5 && Math.random() < EDGE_PROBABILITY + (1 / dist) * 0.1) {
                    edg.push([i, j]);
                }
            }
        }

        const geo = new THREE.SphereGeometry(0.12, 12, 12);

        const mat = new THREE.MeshStandardMaterial({
            color: '#3b82f6',
            emissive: '#3b82f6',
            emissiveIntensity: 0.3,
            roughness: 0.4,
            metalness: 0.6
        });

        const lineMat = new THREE.LineBasicMaterial({
            color: '#3b82f6',
            transparent: true,
            opacity: 0.2
        });

        return { positions: pos, edges: edg, sphereGeo: geo, nodeMaterial: mat, lineMaterial: lineMat };
    }, [nodeCount]);

    // Build edge geometry
    const lineGeometry = useMemo(() => {
        const points = [];
        for (const [i, j] of edges) {
            points.push(positions[i].x, positions[i].y, positions[i].z);
            points.push(positions[j].x, positions[j].y, positions[j].z);
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
        return geo;
    }, [positions, edges]);

    // Animate: slow rotation + mouse parallax
    useFrame((_, delta) => {
        if (!groupRef.current) return;

        // Auto rotation
        groupRef.current.rotation.y += delta * 0.05;

        // Mouse parallax (smooth lerp)
        const targetRotX = pointer.y * -0.05;
        const targetRotX2 = pointer.x * 0.1;
        groupRef.current.rotation.x += (targetRotX - groupRef.current.rotation.x) * 0.02;
        groupRef.current.rotation.z += (targetRotX2 - groupRef.current.rotation.z) * 0.02;
    });

    return (
        <group ref={groupRef}>
            {/* Edges */}
            <lineSegments geometry={lineGeometry} material={lineMaterial} />

            {/* Nodes */}
            {positions.map((pos, i) => (
                <mesh key={i} geometry={sphereGeo} material={nodeMaterial} position={pos} />
            ))}
        </group>
    );
};

export default NodeGraph;
