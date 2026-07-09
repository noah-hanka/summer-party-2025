import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Response } from '../lib/supabase';
import { PARTY_DATES } from '../config';

export default function PartyOverview() {
  const [responses, setResponses] = useState<Response[]>([]);

  useEffect(() => {
    // initial fetch
    supabase
      .from('responses')
      .select('*')
      .order('updated_at', { ascending: true })
      .then(({ data }) => {
        if (data) setResponses(data as Response[]);
      });

    // real-time subscription
    const channel = supabase
      .channel('responses-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'responses' },
        () => {
          supabase
            .from('responses')
            .select('*')
            .order('updated_at', { ascending: true })
            .then(({ data }) => {
              if (data) setResponses(data as Response[]);
            });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const bringing = responses.filter((r) => r.bringing);
  const withNotes = responses.filter((r) => r.note);

  const cardStyle: React.CSSProperties = {
    background: '#fff',
    borderRadius: 14,
    padding: '20px 24px',
    boxShadow: '0 2px 16px rgba(26,43,74,0.07)',
    marginBottom: 24,
  };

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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {PARTY_DATES.map((date) => {
              const free = responses.filter((r) => r.dates?.includes(date));
              return (
                <div key={date} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 700, minWidth: 90, fontSize: '0.9rem', color: 'var(--navy)' }}>
                    {date}
                  </span>
                  {free.length === 0 ? (
                    <span style={{ fontSize: '0.85rem', color: '#9ca3af' }}>—</span>
                  ) : (
                    free.map((r) => (
                      <span
                        key={r.name}
                        style={{
                          padding: '4px 12px',
                          borderRadius: 50,
                          background: 'var(--teal)',
                          color: '#fff',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                        }}
                      >
                        {r.name}
                      </span>
                    ))
                  )}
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
                <span
                  style={{
                    fontWeight: 700,
                    color: 'var(--coral)',
                    minWidth: 90,
                    fontSize: '0.9rem',
                    paddingTop: 1,
                  }}
                >
                  {r.name}
                </span>
                <span style={{ fontSize: '0.9rem', color: 'var(--navy)' }}>{r.bringing}</span>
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
                style={{
                  background: '#f9f5ef',
                  borderRadius: 10,
                  padding: '12px 16px',
                  borderLeft: '3px solid var(--teal)',
                }}
              >
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--coral)' }}>
                  {r.name}
                </span>
                <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: 'var(--navy)' }}>{r.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
