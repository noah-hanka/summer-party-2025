import { useEffect, useState } from 'react';
import { playWaveCrash } from '../lib/sounds';

function Cloud({ top, scale, duration, delay }: { top: string; scale: number; duration: number; delay: number }) {
  return (
    <div
      className="cloud"
      style={{
        top,
        transform: `scale(${scale})`,
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`,
      }}
    >
      <div className="cloud-puff" style={{ width: 70, height: 40, left: 0, top: 10 }} />
      <div className="cloud-puff" style={{ width: 50, height: 50, left: 30, top: 0 }} />
      <div className="cloud-puff" style={{ width: 60, height: 36, left: 66, top: 14 }} />
    </div>
  );
}

function PalmTree({ flip, height, color, style }: { flip?: boolean; height: number; color: string; style?: React.CSSProperties }) {
  const fronds = [-75, -42, -12, 18, 48, 80];
  return (
    <svg
      className="palm-sway"
      viewBox="0 0 140 220"
      width={height * 0.64}
      height={height}
      style={{
        position: 'absolute',
        transform: flip ? 'scaleX(-1)' : undefined,
        transformOrigin: 'bottom center',
        ...style,
      }}
    >
      <path
        d="M62,220 C58,180 70,150 64,120 C58,95 68,72 63,55 L71,55 C67,72 76,95 71,120 C66,150 78,180 76,220 Z"
        fill={color}
      />
      <g transform="translate(67,55)">
        {fronds.map((angle) => (
          <path
            key={angle}
            d="M0,0 C-24,-16 -54,-13 -74,6 C-50,-3 -20,0 0,10 Z"
            fill={color}
            transform={`rotate(${angle})`}
          />
        ))}
      </g>
    </svg>
  );
}

const WAVE_PATH =
  'M0,90 C100,50 200,130 300,90 C400,50 500,130 600,90 C700,50 800,130 900,90 C1000,50 1100,130 1200,90 L1200,200 L0,200 Z';

function WaveLayer({ color, opacity, bottom, height, duration, reverse }: { color: string; opacity: number; bottom: string | number; height: string | number; duration: number; reverse?: boolean }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom,
        height,
        overflow: 'hidden',
        lineHeight: 0,
      }}
    >
      <div
        className={reverse ? 'wave-track wave-track-reverse' : 'wave-track'}
        style={{ width: '200%', height: '100%', animationDuration: `${duration}s` }}
      >
        <svg viewBox="0 0 2400 200" preserveAspectRatio="none" width="100%" height="100%" style={{ display: 'block' }}>
          <path d={WAVE_PATH} fill={color} opacity={opacity} />
          <path d={WAVE_PATH} fill={color} opacity={opacity} transform="translate(1200,0)" />
        </svg>
      </div>
    </div>
  );
}

interface BeachHeroProps {
  onEnter: () => void;
}

export default function BeachHero({ onEnter }: BeachHeroProps) {
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowButton(true), 1000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="beach-hero">
      <div className="beach-sky" />
      <div className="sun-glow" />
      <div className="sun" />

      <Cloud top="14%" scale={1} duration={70} delay={0} />
      <Cloud top="22%" scale={0.7} duration={95} delay={-30} />
      <Cloud top="9%" scale={0.55} duration={60} delay={-15} />

      <PalmTree flip color="#1F5C4E" height={190} style={{ left: '-2%', bottom: '17%', opacity: 0.55 }} />
      <PalmTree color="#1F5C4E" height={160} style={{ right: '2%', bottom: '19%', opacity: 0.5 }} />

      <WaveLayer color="#6FD2D6" opacity={0.55} bottom="14%" height="14vh" duration={22} />
      <WaveLayer color="#0077B6" opacity={0.92} bottom="12%" height="12vh" duration={14} reverse />

      <div className="beach-sand" />

      <PalmTree flip color="#123C34" height={280} style={{ left: '-4%', bottom: 0 }} />
      <PalmTree color="#0E2A22" height={230} style={{ right: '-2%', bottom: 0 }} />

      <div className="beach-hero-content">
        <div className="fade-in beach-hero-title">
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
            2026 ☀️
          </p>
        </div>

        {showButton && (
          <button
            className="fade-in"
            onClick={() => {
              playWaveCrash();
              onEnter();
            }}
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
            Let's go! 🏖️
          </button>
        )}
      </div>
    </div>
  );
}
