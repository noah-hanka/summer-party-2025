import { useResponses } from '../lib/useResponses';
import { GUESTS } from '../config';

const ROASTS = [
  (n: number) => `${n} people are still ghosting this RSVP. You know who you are.`,
  (n: number) => `${n} of you are one tab away from responding. Just do it.`,
  (n: number) => `${n} stragglers left. The burgers are not waiting for you.`,
  (n: number) => `${n} people currently pretending this form doesn't exist.`,
  (n: number) => `${n} guests still "loading"... buffering since forever.`,
  (n: number) => `${n} people one text away from a passive-aggressive follow-up.`,
];

export default function RoastCountdown() {
  const responses = useResponses();
  const responded = new Set(responses.map((r) => r.name));
  const missing = GUESTS.filter((g) => !responded.has(g));

  const cardStyle: React.CSSProperties = {
    background: '#fff',
    borderRadius: 16,
    padding: '20px 24px',
    boxShadow: '0 2px 16px rgba(26,43,74,0.07)',
    flex: '1 1 260px',
  };

  if (missing.length === 0) {
    return (
      <div style={cardStyle}>
        <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--navy)' }}>
          🏆 Everyone's in! Zero stragglers. Shocking, honestly.
        </div>
      </div>
    );
  }

  const roast = ROASTS[missing.length % ROASTS.length](missing.length);

  return (
    <div style={cardStyle}>
      <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--navy)', marginBottom: 10 }}>
        ⏳ {roast}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {missing.map((name) => (
          <span
            key={name}
            style={{
              padding: '3px 10px',
              borderRadius: 50,
              background: '#f9f5ef',
              border: '1px solid #e8e0d0',
              color: '#9ca3af',
              fontSize: '0.78rem',
              fontWeight: 600,
            }}
          >
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}
