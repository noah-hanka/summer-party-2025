import { useState, useEffect } from 'react';
import BeachScene from './components/BeachScene';
import NamePicker from './components/NamePicker';
import RsvpForm from './components/RsvpForm';
import PartyOverview from './components/PartyOverview';
import { supabase } from './lib/supabase';
import type { Response } from './lib/supabase';

type Screen = 'beach' | 'main';

export default function App() {
  const [screen, setScreen] = useState<Screen>('beach');
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [existing, setExisting] = useState<Response | null>(null);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!selectedName) {
      setExisting(null);
      return;
    }
    setLoadingExisting(true);
    supabase
      .from('responses')
      .select('*')
      .eq('name', selectedName)
      .maybeSingle()
      .then(({ data }) => {
        setExisting(data as Response | null);
        setLoadingExisting(false);
      });
  }, [selectedName, refreshKey]);

  if (screen === 'beach') {
    return <BeachScene onEnter={() => setScreen('main')} />;
  }

  return (
    <div className="wave-transition" style={{ minHeight: '100vh', background: 'var(--sand)' }}>
      {/* Header */}
      <div
        style={{
          background: 'linear-gradient(135deg, var(--ocean-deep), var(--ocean-light))',
          padding: '28px 24px',
          textAlign: 'center',
          color: '#fff',
        }}
      >
        <div style={{ fontSize: '2rem', marginBottom: 6 }}>🌊☀️🏖️</div>
        <h1 style={{ margin: 0, fontWeight: 900, fontSize: 'clamp(1.6rem, 5vw, 2.4rem)', letterSpacing: '-0.5px' }}>
          Summer Party 2025
        </h1>
        <p style={{ margin: '6px 0 0', opacity: 0.85, fontSize: '0.95rem' }}>
          Pick your dates · share what you're bringing · let's celebrate!
        </p>
      </div>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '32px 20px' }}>
        {/* Name picker */}
        <div
          style={{
            background: '#fff',
            borderRadius: 16,
            padding: '24px 28px',
            marginBottom: 24,
            boxShadow: '0 2px 16px rgba(26,43,74,0.07)',
          }}
        >
          <NamePicker selected={selectedName} onSelect={setSelectedName} />
        </div>

        {/* RSVP form */}
        {selectedName && (
          <div
            className="fade-in"
            style={{
              background: '#fff',
              borderRadius: 16,
              padding: '24px 28px',
              marginBottom: 32,
              boxShadow: '0 2px 16px rgba(26,43,74,0.07)',
            }}
          >
            <h2 style={{ margin: '0 0 20px', fontSize: '1.3rem', fontWeight: 700, color: 'var(--navy)' }}>
              Hey {selectedName}! 👋
            </h2>
            {loadingExisting ? (
              <p style={{ color: '#9ca3af' }}>Loading your info…</p>
            ) : (
              <RsvpForm
                name={selectedName}
                existing={existing}
                onSaved={() => setRefreshKey((k) => k + 1)}
              />
            )}
          </div>
        )}

        {/* Party overview */}
        <PartyOverview />
      </div>

      {/* Footer */}
      <div style={{ textAlign: 'center', padding: '20px', color: '#9ca3af', fontSize: '0.8rem' }}>
        🌴 See you at the beach!
      </div>
    </div>
  );
}
