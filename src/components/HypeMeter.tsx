import { useResponses } from '../lib/useResponses';
import { GUESTS } from '../config';

function caption(pct: number): string {
  if (pct === 0) return 'crickets 🦗';
  if (pct <= 20) return 'lukewarm 🌤️';
  if (pct <= 40) return 'warming up 🌞';
  if (pct <= 60) return 'heating up 🌡️';
  if (pct <= 80) return 'on fire 🔥';
  if (pct < 100) return 'legendary 🌋';
  return 'MAXIMUM DEGENERACY ACHIEVED 🎆';
}

export default function HypeMeter() {
  const responses = useResponses();
  const hyped = new Set(
    responses.filter((r) => r.dates && Object.values(r.dates).some((s) => s === 'yes')).map((r) => r.name)
  );
  const pct = GUESTS.length > 0 ? Math.round((hyped.size / GUESTS.length) * 100) : 0;

  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 16,
        padding: '20px 24px',
        boxShadow: '0 2px 16px rgba(26,43,74,0.07)',
        flex: '1 1 260px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
        <h3 style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy)' }}>
          Hype Meter 📈
        </h3>
        <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--coral)' }}>{pct}%</span>
      </div>
      <div style={{ height: 22, background: '#f0ebe2', borderRadius: 50, overflow: 'hidden' }}>
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            background: 'linear-gradient(90deg, var(--teal), var(--coral))',
            transition: 'width 0.6s cubic-bezier(0.16,1,0.3,1)',
          }}
        />
      </div>
      <div style={{ marginTop: 10, fontSize: '0.85rem', fontWeight: 700, color: 'var(--navy)' }}>
        {caption(pct)}
      </div>
    </div>
  );
}
