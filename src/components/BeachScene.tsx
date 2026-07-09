import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function Ocean() {
  const meshRef = useRef<THREE.Mesh>(null);
  const segments = 80;

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(30, 20, segments, segments);
    return geo;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z =
        Math.sin(x * 0.5 + t * 1.2) * 0.3 +
        Math.sin(y * 0.8 + t * 0.9) * 0.2 +
        Math.sin((x + y) * 0.4 + t * 0.7) * 0.15;
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} geometry={geometry} rotation={[-Math.PI / 2.4, 0, 0]} position={[0, -1.5, 0]}>
      <meshPhongMaterial
        color="#0099cc"
        shininess={120}
        specular={new THREE.Color('#88ddff')}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function Sun() {
  return (
    <mesh position={[5, 4, -8]}>
      <sphereGeometry args={[1.2, 32, 32]} />
      <meshBasicMaterial color="#FFD700" />
    </mesh>
  );
}

function PalmTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* trunk */}
      <mesh position={[0, 1.2, 0]} rotation={[0, 0, 0.15]}>
        <cylinderGeometry args={[0.08, 0.14, 2.8, 8]} />
        <meshLambertMaterial color="#8B5E3C" />
      </mesh>
      {/* fronds */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh
          key={i}
          position={[0, 2.7, 0]}
          rotation={[0.4, (i / 5) * Math.PI * 2, 0]}
        >
          <coneGeometry args={[0.05, 1.4, 4]} />
          <meshLambertMaterial color="#2d8a4e" />
        </mesh>
      ))}
    </group>
  );
}

function Seagull({ startX, startY, speed }: { startX: number; startY: number; speed: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed;
    ref.current.position.x = startX + Math.sin(t) * 0.5 - (t % 20) * 0.8;
    ref.current.position.y = startY + Math.cos(t * 2) * 0.1;
    if (ref.current.position.x < -15) ref.current.position.x = 15;
  });

  const wingShape = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.quadraticCurveTo(0.3, 0.15, 0.6, 0);
    shape.quadraticCurveTo(0.3, -0.05, 0, 0);
    return shape;
  }, []);

  return (
    <group ref={ref} position={[startX, startY, -3]}>
      <mesh>
        <shapeGeometry args={[wingShape]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>
      <mesh scale={[-1, 1, 1]}>
        <shapeGeometry args={[wingShape]} />
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Sand() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 3]}>
      <planeGeometry args={[30, 6]} />
      <meshLambertMaterial color="#F5DEB3" />
    </mesh>
  );
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[5, 8, 3]} intensity={1.5} color="#fffacd" />
      <pointLight position={[5, 4, -8]} intensity={2} color="#FFD700" distance={20} />

      {/* Sky gradient via background */}
      <color attach="background" args={['#87CEEB']} />

      <Sun />
      <Ocean />
      <Sand />
      <PalmTree position={[-5, -2, 1]} />
      <PalmTree position={[4.5, -2, 0.5]} />

      <Seagull startX={3} startY={2.5} speed={0.4} />
      <Seagull startX={-2} startY={3.2} speed={0.3} />
      <Seagull startX={6} startY={2} speed={0.5} />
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
      <Canvas camera={{ position: [0, 1, 8], fov: 60 }}>
        <Scene />
      </Canvas>

      {/* overlay text */}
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
            textShadow: '0 2px 20px rgba(0,0,0,0.4)',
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
            Summer Party
          </h1>
          <p
            style={{
              margin: '8px 0 0',
              fontSize: 'clamp(1rem, 3vw, 1.5rem)',
              color: 'rgba(255,255,255,0.9)',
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
            Let's Go 🏖️
          </button>
        )}
      </div>
    </div>
  );
}
