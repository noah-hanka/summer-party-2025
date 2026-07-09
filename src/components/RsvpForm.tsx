import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Response } from '../lib/supabase';
import { PARTY_DATES } from '../config';
import { playAirHorn } from '../lib/sounds';

type DateStatus = 'yes' | 'maybe' | 'no';
type DateStatuses = Record<string, DateStatus>;

interface Props {
  name: string;
  existing: Response | null;
  onSaved: () => void;
  onCelebrate?: () => void;
}

const STATUS_OPTIONS: { value: DateStatus; label: string; emoji: string; color: string; bg: string; shadow: string }[] = [
  { value: 'yes',   label: 'Yes',   emoji: '✓', color: '#fff', bg: '#2d9e6b', shadow: 'rgba(45,158,107,0.35)' },
  { value: 'maybe', label: 'Maybe', emoji: '~', color: '#fff', bg: '#e0960a', shadow: 'rgba(224,150,10,0.35)'  },
  { value: 'no',    label: 'No',    emoji: '✕', color: '#fff', bg: '#d94f4f', shadow: 'rgba(217,79,79,0.35)'   },
];

function parseDates(raw: Response['dates'] | undefined): DateStatuses {
  if (!raw || Array.isArray(raw)) return {};
  return raw as DateStatuses;
}

export default function RsvpForm({ name, existing, onSaved, onCelebrate }: Props) {
  const [dateStatuses, setDateStatuses] = useState<DateStatuses>(parseDates(existing?.dates));
  const [bringing, setBringing] = useState(existing?.bringing ?? '');
  const [plusOne, setPlusOne] = useState(existing?.plus_one ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const [saving, setSaving] = useState(false);
  const [rescinding, setRescinding] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(
    existing ? new Date(existing.updated_at).toLocaleTimeString() : null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDateStatuses(parseDates(existing?.dates));
    setBringing(existing?.bringing ?? '');
    setPlusOne(existing?.plus_one ?? '');
    setNote(existing?.note ?? '');
    setSavedAt(existing ? new Date(existing.updated_at).toLocaleTimeString() : null);
    setError(null);
  }, [existing, name]);

  const allAnswered = PARTY_DATES.every((d) => dateStatuses[d]);

  async function save() {
    setSaving(true);
    setError(null);
    const { error: err } = await supabase.from('responses').upsert(
      { name, dates: dateStatuses, bringing: bringing || null, plus_one: plusOne || null, note: note || null, updated_at: new Date().toISOString() },
      { onConflict: 'name' }
    );
    setSaving(false);
    if (err) {
      setError(err.message);
    } else {
      setSavedAt(new Date().toLocaleTimeString());
      localStorage.setItem('summer-party-2025-name', name);
      playAirHorn();
      onCelebrate?.();
      onSaved();
    }
  }

  async function rescind() {
    if (!window.confirm("Rescind your RSVP? This deletes everything you've entered.")) return;
    setRescinding(true);
    setError(null);
    const { error: err } = await supabase.from('responses').delete().eq('name', name);
    setRescinding(false);
    if (err) {
      setError(err.message);
    } else {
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
        <h3 style={{ margin: '0 0 4px', fontSize: '1.1rem', fontWeight: 700 }}>
          Which dates work for you? 📅
        </h3>
        <p style={{ margin: '0 0 14px', fontSize: '0.82rem', color: '#9ca3af' }}>
          Required for all dates before saving.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {PARTY_DATES.map((date) => {
            const current = dateStatuses[date];
            return (
              <div key={date} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, minWidth: 84, fontSize: '0.9rem', color: 'var(--navy)' }}>
                  {date}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {STATUS_OPTIONS.map(({ value, label, emoji, color, bg, shadow }) => {
                    const active = current === value;
                    return (
                      <button
                        key={value}
                        onClick={() => setDateStatuses((prev) => ({ ...prev, [date]: value }))}
                        style={{
                          padding: '7px 16px',
                          borderRadius: 8,
                          border: `2px solid ${active ? bg : '#e8e0d0'}`,
                          background: active ? bg : '#fff',
                          color: active ? color : '#9ca3af',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          cursor: 'pointer',
                          transition: 'all 0.15s',
                          boxShadow: active ? `0 2px 10px ${shadow}` : 'none',
                          letterSpacing: '0.02em',
                        }}
                      >
                        {active ? `${emoji} ` : ''}{label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* What are you bringing */}
      <div>
        <label style={{ display: 'block', fontWeight: 700, marginBottom: 4, fontSize: '1.1rem' }}>
          Are you bringing anything? 🍉
        </label>
        <p style={{ margin: '0 0 8px', fontSize: '0.82rem', color: '#9ca3af' }}>
          Totally optional — no pressure, just a heads up if you feel like it.
        </p>
        <input
          type="text"
          value={bringing}
          onChange={(e) => setBringing(e.target.value)}
          placeholder="e.g. pasta salad, sunscreen, speaker... or leave blank"
          style={inputStyle}
          onFocus={(e) => ((e.target as HTMLInputElement).style.borderColor = 'var(--coral)')}
          onBlur={(e) => ((e.target as HTMLInputElement).style.borderColor = '#e8e0d0')}
        />
      </div>

      {/* Plus one */}
      <div>
        <label style={{ display: 'block', fontWeight: 700, marginBottom: 8, fontSize: '1.1rem' }}>
          Bringing a +1? 💑
        </label>
        <input
          type="text"
          value={plusOne}
          onChange={(e) => setPlusOne(e.target.value)}
          placeholder="Their name (leave blank if flying solo)"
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

      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <button
          onClick={save}
          disabled={saving || !allAnswered}
          title={!allAnswered ? 'Answer all three dates first' : undefined}
          style={{
            padding: '12px 32px',
            borderRadius: 50,
            border: 'none',
            background: saving || !allAnswered ? '#ccc' : 'var(--coral)',
            color: '#fff',
            fontWeight: 700,
            fontSize: '1rem',
            cursor: saving || !allAnswered ? 'not-allowed' : 'pointer',
            boxShadow: allAnswered && !saving ? '0 2px 16px rgba(255,107,107,0.4)' : 'none',
            transition: 'all 0.15s',
          }}
        >
          {saving ? 'Saving…' : savedAt ? 'Update ✓' : 'Save RSVP 🎉'}
        </button>
        {existing && (
          <button
            onClick={rescind}
            disabled={rescinding}
            style={{
              padding: '12px 24px',
              borderRadius: 50,
              border: '2px solid #d94f4f',
              background: '#fff',
              color: '#d94f4f',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: rescinding ? 'not-allowed' : 'pointer',
              opacity: rescinding ? 0.6 : 1,
              transition: 'all 0.15s',
            }}
          >
            {rescinding ? 'Rescinding…' : 'Rescind RSVP'}
          </button>
        )}
        {!allAnswered && (
          <span style={{ fontSize: '0.82rem', color: '#9ca3af' }}>
            Answer all dates to save
          </span>
        )}
        {savedAt && allAnswered && (
          <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
            Last saved at {savedAt}
          </span>
        )}
      </div>
    </div>
  );
}
