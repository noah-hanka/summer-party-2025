import { useEffect, useState } from 'react';
import BeachHero from './components/BeachHero';
import Confetti from './components/Confetti';
import ErikCorner from './components/ErikCorner';
import HypeMeter from './components/HypeMeter';
import NamePicker from './components/NamePicker';
import PartyOverview from './components/PartyOverview';
import RoastCountdown from './components/RoastCountdown';
import RsvpForm from './components/RsvpForm';
import SoundToggle from './components/SoundToggle';
import StickyBoard from './components/StickyBoard';
import WeatherWidget from './components/WeatherWidget';
import type { Response } from './lib/supabase';
import { supabase } from './lib/supabase';

type Screen = 'beach' | 'main';

const ENTERED_KEY = 'summer-party-2025-entered';

export default function App() {
  const [screen, setScreen] = useState<Screen>(
    () => (localStorage.getItem(ENTERED_KEY) ? 'main' : 'beach')
  );
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [rememberedName, setRememberedName] = useState<string | null>(null);
  const [existing, setExisting] = useState<Response | null>(null);
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [celebrate, setCelebrate] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem('summer-party-2025-name');
    if (saved) {
      setRememberedName(saved);
      setSelectedName(saved);
    }
  }, []);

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
    return (
      <BeachHero
        onEnter={() => {
          localStorage.setItem(ENTERED_KEY, '1');
          setScreen('main');
        }}
      />
    );
  }

  return (
    <div className="wave-transition" style={{ minHeight: '100vh', background: 'var(--sand)' }}>
      <Confetti trigger={celebrate} />

      {/* Header */}
      <div
        style={{
          position: 'relative',
          background: 'linear-gradient(135deg, var(--ocean-deep), var(--ocean-light))',
          padding: '28px 24px',
          textAlign: 'center',
          color: '#fff',
        }}
      >
        <SoundToggle />
        <div style={{ fontSize: '2rem', marginBottom: 6 }}>🌊☀️🏖️</div>
        <h1 style={{ margin: 0, fontWeight: 900, fontSize: 'clamp(1.6rem, 5vw, 2.4rem)', letterSpacing: '-0.5px' }}>
          Summer Party 2026
        </h1>
        <p style={{ margin: '6px 0 0', opacity: 0.85, fontSize: '0.95rem' }}>
          Fill in the form, don't be gay · share what you're bringing
        </p>
      </div>

      {/* Vibe check */}
      <div style={{ maxWidth: 760, margin: '24px auto 0', padding: '0 20px', display: 'flex', flexWrap: 'wrap', gap: 20 }}>
        <WeatherWidget />
        <HypeMeter />
        <RoastCountdown />
      </div>

      {/* Info section */}
      <div style={{ maxWidth: 760, margin: '24px auto 0', padding: '0 20px' }}>
        <div
          style={{
            background: '#fff',
            borderRadius: 16,
            padding: '24px 28px',
            boxShadow: '0 2px 16px rgba(26,43,74,0.07)',
            display: 'flex',
            flexWrap: 'wrap',
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: '1 1 220px' }}>
            <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>📍</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--teal)', marginBottom: 4 }}>Location</div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=225+Mulberry+Road+Mansfield+Center+CT+06250"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--navy)', fontWeight: 600, fontSize: '0.95rem', textDecoration: 'none', lineHeight: 1.4 }}
              >
                225 Mulberry Road<br />
                Mansfield Center, CT 06250
              </a>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: '1 1 160px' }}>
            <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>🕑</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--teal)', marginBottom: 4 }}>Time</div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--navy)' }}>Starts at 2:00 PM</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, flex: '1 1 220px' }}>
            <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>🎉</span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--teal)', marginBottom: 4 }}>What to expect</div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--navy)', lineHeight: 1.6 }}>
                Swimming 🏊 · Burgers &amp; dogs 🍔 · Drinking 🍻 · Degeneracy 😈 · and more
                <br />
                <span style={{ fontWeight: 700 }}>BYOB - But there will be a cocktail</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '24px 20px' }}>
        {/* Name picker */}
        <div
          style={{
            background: '#fff',
            borderRadius: 16,
            padding: '24px 28px',
            marginBottom: 24,
            boxShadow: '0 2px 16px rgba(26,43,74,0.07)',
            position: 'relative',
          }}
        >
          {rememberedName && (
            <button
              onClick={() => {
                localStorage.removeItem('summer-party-2025-name');
                setRememberedName(null);
                setSelectedName(null);
              }}
              title="Clear remembered name"
              style={{
                position: 'absolute',
                top: 14,
                right: 16,
                background: 'none',
                border: '1px solid #e0d8ce',
                borderRadius: 6,
                padding: '3px 8px',
                fontSize: '0.72rem',
                color: '#9ca3af',
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              × not you?
            </button>
          )}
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
                onCelebrate={() => setCelebrate((c) => c + 1)}
              />
            )}
          </div>
        )}

        {existing && (
          <>
            {/* Pin board */}
            <StickyBoard name={selectedName} />

            {/* Party overview */}
            <PartyOverview />
          </>
        )}

        {/* Erik corner */}
        {selectedName && <ErikCorner name={selectedName} />}
      </div>

      {/* Footer */}
      <div style={{ textAlign: 'center', padding: '20px', color: '#9ca3af', fontSize: '0.8rem' }}>
        🌴 See you there!
      </div>
    </div>
  );
}
