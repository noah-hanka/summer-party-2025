import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { ErikThank } from '../lib/supabase';
import { GUESTS } from '../config';
import { playPop } from '../lib/sounds';

const CALLOUTS = [
  (n: number) => `${n} people currently enjoying Erik's house without a single thank you. Rude.`,
  (n: number) => `${n} guests forgot whose backyard this is.`,
  (n: number) => `${n} people about to drink Erik's water pressure dry with zero gratitude.`,
  (n: number) => `${n} freeloaders haven't thanked the man who owns the grill.`,
  (n: number) => `${n} people one Wi-Fi password away from remembering to say thanks.`,
];

interface Props {
  name: string | null;
}

export default function ErikCorner({ name }: Props) {
  const [thanks, setThanks] = useState<ErikThank[]>([]);
  const [thanking, setThanking] = useState(false);

  useEffect(() => {
    const fetchThanks = () => {
      supabase
        .from('erik_thanks')
        .select('*')
        .then(({ data }) => { if (data) setThanks(data as ErikThank[]); });
    };

    fetchThanks();

    const channel = supabase
      .channel(`erik-thanks-live-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'erik_thanks' }, fetchThanks)
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const thankedNames = new Set(thanks.map((t) => t.name));
  const notThanked = GUESTS.filter((g) => !thankedNames.has(g));
  const alreadyThanked = name ? thankedNames.has(name) : false;

  async function thankErik() {
    if (!name || alreadyThanked) return;
    setThanking(true);
    const { error } = await supabase.from('erik_thanks').insert({ name });
    setThanking(false);
    if (!error) playPop();
  }

  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 16,
        padding: '24px 28px',
        marginBottom: 24,
        boxShadow: '0 2px 16px rgba(26,43,74,0.07)',
      }}
    >
      <h2 style={{ margin: '0 0 4px', fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy)' }}>
        Thank Erik 🙏
      </h2>
      <p style={{ margin: '0 0 16px', fontSize: '0.85rem', color: '#9ca3af' }}>
        It's his house. His yard. His grill. Show some respect.
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
        <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--coral)' }}>
          {thanks.length}
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--navy)', fontWeight: 600 }}>
          thank-you{thanks.length === 1 ? '' : 's'} and counting
        </div>
        {name && (
          <button
            onClick={thankErik}
            disabled={thanking || alreadyThanked}
            style={{
              marginLeft: 'auto',
              padding: '10px 24px',
              borderRadius: 50,
              border: 'none',
              background: alreadyThanked ? '#2d9e6b' : thanking ? '#ccc' : 'var(--coral)',
              color: '#fff',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: alreadyThanked || thanking ? 'default' : 'pointer',
            }}
          >
            {alreadyThanked ? '✓ Thanked' : thanking ? 'Thanking…' : '🙏 Thank Erik'}
          </button>
        )}
      </div>

      {notThanked.length > 0 && (
        <div
          style={{
            background: '#f9f5ef',
            borderRadius: 10,
            padding: '12px 16px',
            borderLeft: '3px solid var(--coral)',
          }}
        >
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--navy)', marginBottom: 8 }}>
            {CALLOUTS[notThanked.length % CALLOUTS.length](notThanked.length)}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {notThanked.map((g) => (
              <span
                key={g}
                style={{
                  padding: '3px 10px',
                  borderRadius: 50,
                  background: '#fff',
                  border: '1px solid #e8e0d0',
                  color: '#9ca3af',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                }}
              >
                {g}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
