import { Sky } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

function Ocean() {
  const meshRef = useRef<THREE.Mesh>(null);
  const segments = 80;

  const geometry = useMemo(() => {
    return new THREE.PlaneGeometry(40, 24, segments, segments);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z =
        Math.sin(x * 0.5 + t * 1.2) * 0.35 +
        Math.sin(y * 0.8 + t * 0.9) * 0.22 +
        Math.sin((x + y) * 0.4 + t * 0.7) * 0.18;
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} geometry={geometry} rotation={[-Math.PI / 2.3, 0, 0]} position={[0, -1.8, -2]}>
      <meshStandardMaterial
        color="#0077aa"
        metalness={0.15}
        roughness={0.15}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function PalmTree({ position, lean = 0.12 }: { position: [number, number, number]; lean?: number }) {
  const trunkGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(lean * 0.5, 0.8, 0),
      new THREE.Vector3(lean * 1.2, 1.8, 0),
      new THREE.Vector3(lean * 2, 2.8, 0),
      new THREE.Vector3(lean * 2.4, 3.6, 0),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.11, 8, false);
  }, [lean]);

  const fronds = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const angle = (i / 7) * Math.PI * 2;
      const droop = 0.45 + Math.random() * 0.15;
      const length = 1.6 + Math.random() * 0.4;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(
          Math.cos(angle) * length * 0.4,
          droop * 0.3,
          Math.sin(angle) * length * 0.4
        ),
        new THREE.Vector3(
          Math.cos(angle) * length,
          -droop,
          Math.sin(angle) * length
        ),
      ]);
      return { curve, angle, length };
    });
  }, []);

  const topX = lean * 2.4;

  return (
    <group position={position}>
      {/* trunk */}
      <mesh geometry={trunkGeometry}>
        <meshStandardMaterial color="#6B4226" roughness={0.9} metalness={0} />
      </mesh>

      {/* fronds */}
      {fronds.map(({ curve, angle }, i) => {
        const geo = new THREE.TubeGeometry(curve, 8, 0.04 - i * 0.002, 4, false);
        return (
          <group key={i} position={[topX, 3.6, 0]}>
            <mesh geometry={geo}>
              <meshStandardMaterial color={i % 2 === 0 ? '#2d7a3a' : '#3a9148'} roughness={0.8} side={THREE.DoubleSide} />
            </mesh>
            {/* leaf blade */}
            <mesh
              position={[
                Math.cos(angle) * 0.9,
                -0.3,
                Math.sin(angle) * 0.9,
              ]}
              rotation={[Math.PI / 2 - 0.3, angle, 0]}
            >
              <planeGeometry args={[0.22, 1.0, 1, 4]} />
              <meshStandardMaterial color="#2d7a3a" roughness={0.8} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function Sand() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.85, 4]}>
      <planeGeometry args={[40, 10]} />
      <meshStandardMaterial color="#E8D5A3" roughness={1} metalness={0} />
    </mesh>
  );
}

function Seagull({ startX, startY, speed }: { startX: number; startY: number; speed: number }) {
  const ref = useRef<THREE.Group>(null);
  const offset = useRef(Math.random() * 20);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed + offset.current;
    ref.current.position.x = startX - (t % 28) * 0.7 + 14;
    ref.current.position.y = startY + Math.sin(t * 3) * 0.08;
    if (ref.current.position.x < -16) ref.current.position.x = 16;
  });

  const wingShape = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.35, 0.18, 0.7, 0);
    shape.quadraticCurveTo(0.35, -0.04, 0, 0);
    return shape;
  }, []);

  return (
    <group ref={ref} position={[startX, startY, -4]}>
      <mesh>
        <shapeGeometry args={[wingShape]} />
        <meshBasicMaterial color="#ffffffee" side={THREE.DoubleSide} />
      </mesh>
      <mesh scale={[-1, 1, 1]}>
        <shapeGeometry args={[wingShape]} />
        <meshBasicMaterial color="#ffffffee" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Umbrella({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* pole */}
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.6, 6]} />
        <meshStandardMaterial color="#d4a574" roughness={0.8} />
      </mesh>
      {/* canopy */}
      <mesh position={[0, 1.4, 0]} rotation={[0, 0, 0]}>
        <coneGeometry args={[0.9, 0.4, 16, 1, true]} />
        <meshStandardMaterial color="#FF6B6B" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.38, 0]}>
        <coneGeometry args={[0.91, 0.05, 16]} />
        <meshStandardMaterial color="#cc4444" roughness={0.6} />
      </mesh>
    </group>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={1.2} color="#fff8e7" />
      <directionalLight position={[8, 12, 4]} intensity={2.5} color="#fffde0" castShadow />
      <hemisphereLight args={['#87ceeb', '#e8d5a3', 0.6]} />

      <Sky
        distance={450000}
        sunPosition={[100, 30, -200]}
        inclination={0.52}
        azimuth={0.18}
        turbidity={7}
        rayleigh={0.6}
        mieCoefficient={0.003}
        mieDirectionalG={0.9}
      />

      <Ocean />
      <Sand />
      <PalmTree position={[-5.5, -1.85, 1]} lean={0.14} />
      <PalmTree position={[4.8, -1.85, 0.5]} lean={-0.1} />
      <Umbrella position={[1.2, -1.85, 2.5]} />

      <Seagull startX={4} startY={3.0} speed={0.35} />
      <Seagull startX={-1} startY={3.8} speed={0.28} />
      <Seagull startX={7} startY={2.6} speed={0.42} />
    </>
  );
}

interface BeachSceneProps {
  onEnter: () => void;
}

export default function BeachScene({ onEnter }: BeachSceneProps) {
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowButton(true), 1500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <Canvas
        camera={{ position: [0, 1.5, 9], fov: 58 }}
        gl={{ antialias: true }}
        shadows
      >
        <Scene />
      </Canvas>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <div
          className="fade-in"
          style={{
            textAlign: 'center',
            textShadow: '0 2px 24px rgba(0,0,0,0.45)',
          }}
        >
          <div style={{ fontSize: 'clamp(2rem, 8vw, 5rem)', marginBottom: 8 }}>🌊</div>
          <h1
            style={{
              margin: 0,
              fontFamily: "'Segoe UI', system-ui, sans-serif",
              fontWeight: 900,
              fontSize: 'clamp(2rem, 7vw, 4.5rem)',
              color: '#fff',
              letterSpacing: '-1px',
              lineHeight: 1.1,
            }}
          >
            Hanka Function Summer Party
          </h1>
          <p
            style={{
              margin: '8px 0 0',
              fontSize: 'clamp(1rem, 3vw, 1.5rem)',
              color: 'rgba(255,255,255,0.92)',
              fontWeight: 500,
            }}
          >
            2025 ☀️
          </p>
        </div>

        {showButton && (
          <button
            className="fade-in"
            onClick={onEnter}
            style={{
              marginTop: 40,
              padding: '14px 36px',
              background: '#FF6B6B',
              color: '#fff',
              border: 'none',
              borderRadius: 50,
              fontSize: '1.1rem',
              fontWeight: 700,
              cursor: 'pointer',
              pointerEvents: 'auto',
              boxShadow: '0 4px 24px rgba(255,107,107,0.5)',
              transition: 'transform 0.15s, box-shadow 0.15s',
              letterSpacing: '0.5px',
            }}
            onMouseEnter={(e) => {
              (e.target as HTMLButtonElement).style.transform = 'scale(1.06)';
              (e.target as HTMLButtonElement).style.boxShadow = '0 6px 32px rgba(255,107,107,0.7)';
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.transform = 'scale(1)';
              (e.target as HTMLButtonElement).style.boxShadow = '0 4px 24px rgba(255,107,107,0.5)';
            }}
          >
            rub button? 🏖️
          </button>
        )}
      </div>
    </div>
  );
}
