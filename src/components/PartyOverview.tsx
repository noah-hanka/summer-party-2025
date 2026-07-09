import { useResponses } from '../lib/useResponses';
import { PARTY_DATES } from '../config';

export default function PartyOverview() {
  const responses = useResponses();

  const bringing = responses.filter((r) => r.bringing || r.plus_one);
  const withNotes = responses.filter((r) => r.note);

  const cardStyle: React.CSSProperties = {
    background: '#fff',
    borderRadius: 14,
    padding: '20px 24px',
    boxShadow: '0 2px 16px rgba(26,43,74,0.07)',
    marginBottom: 24,
  };

  const chip = (label: string, bg: string) => (
    <span
      style={{
        padding: '4px 12px',
        borderRadius: 50,
        background: bg,
        color: '#fff',
        fontSize: '0.82rem',
        fontWeight: 600,
      }}
    >
      {label}
    </span>
  );

  return (
    <div>
      <h2 style={{ margin: '0 0 20px', fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy)' }}>
        Party Overview 🏖️
      </h2>

      {/* Date availability */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 16px', fontWeight: 700, fontSize: '1.05rem' }}>Who's free when? 📅</h3>
        {responses.length === 0 ? (
          <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>No responses yet — be the first!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {PARTY_DATES.map((date) => {
              const yes   = responses.filter((r) => r.dates?.[date] === 'yes');
              const maybe = responses.filter((r) => r.dates?.[date] === 'maybe');
              return (
                <div key={date}>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--navy)', marginBottom: 6 }}>
                    {date}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {yes.map((r) => chip(r.name, '#2d9e6b'))}
                    {maybe.map((r) => chip(`${r.name} (maybe)`, '#e0960a'))}
                    {yes.length === 0 && maybe.length === 0 && (
                      <span style={{ fontSize: '0.85rem', color: '#9ca3af' }}>—</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* What's everyone bringing */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 16px', fontWeight: 700, fontSize: '1.05rem' }}>What's everyone bringing? 🍉</h3>
        {bringing.length === 0 ? (
          <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Nothing listed yet!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {bringing.map((r) => (
              <div key={r.name} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ fontWeight: 700, color: 'var(--coral)', minWidth: 90, fontSize: '0.9rem', paddingTop: 1 }}>
                  {r.name}
                </span>
                <span style={{ fontSize: '0.9rem', color: 'var(--navy)' }}>
                  {r.bringing}
                  {r.bringing && r.plus_one && ' · '}
                  {r.plus_one && `+1: ${r.plus_one}`}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Notes */}
      {withNotes.length > 0 && (
        <div style={cardStyle}>
          <h3 style={{ margin: '0 0 16px', fontWeight: 700, fontSize: '1.05rem' }}>Notes 💬</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {withNotes.map((r) => (
              <div
                key={r.name}
                style={{ background: '#f9f5ef', borderRadius: 10, padding: '12px 16px', borderLeft: '3px solid var(--teal)' }}
              >
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--coral)' }}>{r.name}</span>
                <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: 'var(--navy)' }}>{r.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Date popularity chart */}
      <div style={cardStyle}>
        <h3 style={{ margin: '0 0 20px', fontWeight: 700, fontSize: '1.05rem' }}>Most Popular Dates 📊</h3>
        {responses.length === 0 ? (
          <p style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Waiting for responses…</p>
        ) : (() => {
          const counts = PARTY_DATES.map((date) => {
            const answered = responses.filter((r) => r.dates?.[date] != null).length;
            return {
              date,
              yes:   responses.filter((r) => r.dates?.[date] === 'yes').length,
              maybe: responses.filter((r) => r.dates?.[date] === 'maybe').length,
              no:    responses.filter((r) => r.dates?.[date] === 'no').length,
              answered,
            };
          });
          const maxYes = Math.max(...counts.map((c) => c.yes));

          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {counts.map(({ date, yes, maybe, no, answered }) => {
                const yesPct   = answered > 0 ? (yes   / answered) * 100 : 0;
                const maybePct = answered > 0 ? (maybe / answered) * 100 : 0;
                const noPct    = answered > 0 ? (no    / answered) * 100 : 0;
                const isTop    = yes === maxYes && yes > 0;
                return (
                  <div key={date}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, alignItems: 'baseline' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--navy)' }}>
                        {date}
                        {isTop && (
                          <span style={{ marginLeft: 8, fontSize: '0.72rem', background: 'var(--coral)', color: '#fff', padding: '2px 8px', borderRadius: 50, fontWeight: 700 }}>
                            Most popular
                          </span>
                        )}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: '#6b7280', fontWeight: 600 }}>
                        {yes} yes · {maybe} maybe · {no} no
                      </span>
                    </div>
                    {/* stacked bar */}
                    <div style={{ height: 28, background: '#f0ebe2', borderRadius: 8, overflow: 'hidden', display: 'flex' }}>
                      <div
                        style={{
                          width: `${yesPct}%`,
                          background: '#2d9e6b',
                          transition: 'width 0.6s cubic-bezier(0.16,1,0.3,1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {yesPct > 12 && (
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fff' }}>
                            {Math.round(yesPct)}%
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          width: `${maybePct}%`,
                          background: '#e0960a',
                          transition: 'width 0.6s cubic-bezier(0.16,1,0.3,1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {maybePct > 12 && (
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fff' }}>
                            {Math.round(maybePct)}%
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          width: `${noPct}%`,
                          background: '#d94f4f',
                          transition: 'width 0.6s cubic-bezier(0.16,1,0.3,1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {noPct > 12 && (
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fff' }}>
                            {Math.round(noPct)}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
              }
              {/* Legend */}
              <div style={{ display: 'flex', gap: 16, marginTop: 2 }}>
                {[{ color: '#2d9e6b', label: 'Yes' }, { color: '#e0960a', label: 'Maybe' }, { color: '#d94f4f', label: 'No' }].map(({ color, label }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 12, height: 12, borderRadius: 3, background: color }} />
                    <span style={{ fontSize: '0.8rem', color: '#6b7280', fontWeight: 600 }}>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}
