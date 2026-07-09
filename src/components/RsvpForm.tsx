import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Response } from '../lib/supabase';
import { PARTY_DATES } from '../config';

interface Props {
  name: string;
  existing: Response | null;
  onSaved: () => void;
}

export default function RsvpForm({ name, existing, onSaved }: Props) {
  const [dates, setDates] = useState<string[]>(existing?.dates ?? []);
  const [bringing, setBringing] = useState(existing?.bringing ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(
    existing ? new Date(existing.updated_at).toLocaleTimeString() : null
  );
  const [error, setError] = useState<string | null>(null);

  // sync when existing changes (different name selected)
  useEffect(() => {
    setDates(existing?.dates ?? []);
    setBringing(existing?.bringing ?? '');
    setNote(existing?.note ?? '');
    setSavedAt(existing ? new Date(existing.updated_at).toLocaleTimeString() : null);
    setError(null);
  }, [existing, name]);

  function toggleDate(d: string) {
    setDates((prev) =>
      prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]
    );
  }

  async function save() {
    setSaving(true);
    setError(null);
    const { error: err } = await supabase.from('responses').upsert(
      { name, dates, bringing: bringing || null, note: note || null, updated_at: new Date().toISOString() },
      { onConflict: 'name' }
    );
    setSaving(false);
    if (err) {
      setError(err.message);
    } else {
      setSavedAt(new Date().toLocaleTimeString());
      onSaved();
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 14px',
    border: '2px solid #e8e0d0',
    borderRadius: 10,
    fontSize: '0.95rem',
    fontFamily: 'inherit',
    background: '#fff',
    color: 'var(--navy)',
    outline: 'none',
    transition: 'border-color 0.15s',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Date availability */}
      <div>
        <h3 style={{ margin: '0 0 12px', fontSize: '1.1rem', fontWeight: 700 }}>
          Which dates work for you? 📅
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {PARTY_DATES.map((d) => {
            const checked = dates.includes(d);
            return (
              <button
                key={d}
                onClick={() => toggleDate(d)}
                style={{
                  padding: '10px 20px',
                  borderRadius: 10,
                  border: `2px solid ${checked ? 'var(--teal)' : '#e8e0d0'}`,
                  background: checked ? 'var(--teal)' : '#fff',
                  color: checked ? '#fff' : 'var(--navy)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  transition: 'all 0.15s',
                  boxShadow: checked ? '0 2px 12px rgba(78,205,196,0.35)' : 'none',
                }}
              >
                {checked ? '✓ ' : ''}{d}
              </button>
            );
          })}
        </div>
      </div>

      {/* What are you bringing */}
      <div>
        <label style={{ display: 'block', fontWeight: 700, marginBottom: 8, fontSize: '1.1rem' }}>
          What are you bringing? 🍉
        </label>
        <input
          type="text"
          value={bringing}
          onChange={(e) => setBringing(e.target.value)}
          placeholder="e.g. pasta salad, sunscreen, speaker..."
          style={inputStyle}
          onFocus={(e) => ((e.target as HTMLInputElement).style.borderColor = 'var(--coral)')}
          onBlur={(e) => ((e.target as HTMLInputElement).style.borderColor = '#e8e0d0')}
        />
      </div>

      {/* Note */}
      <div>
        <label style={{ display: 'block', fontWeight: 700, marginBottom: 8, fontSize: '1.1rem' }}>
          Any notes? 💬
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Anything else you want to say..."
          rows={2}
          style={{ ...inputStyle, resize: 'vertical' }}
          onFocus={(e) => ((e.target as HTMLTextAreaElement).style.borderColor = 'var(--coral)')}
          onBlur={(e) => ((e.target as HTMLTextAreaElement).style.borderColor = '#e8e0d0')}
        />
      </div>

      {error && (
        <p style={{ color: '#e53e3e', fontSize: '0.9rem', margin: 0 }}>
          ⚠️ {error}
        </p>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <button
          onClick={save}
          disabled={saving}
          style={{
            padding: '12px 32px',
            borderRadius: 50,
            border: 'none',
            background: saving ? '#ccc' : 'var(--coral)',
            color: '#fff',
            fontWeight: 700,
            fontSize: '1rem',
            cursor: saving ? 'not-allowed' : 'pointer',
            boxShadow: '0 2px 16px rgba(255,107,107,0.4)',
            transition: 'all 0.15s',
          }}
        >
          {saving ? 'Saving…' : savedAt ? 'Update ✓' : 'Save RSVP 🎉'}
        </button>
        {savedAt && (
          <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
            Last saved at {savedAt}
          </span>
        )}
      </div>
    </div>
  );
}
