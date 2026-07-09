import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { StickyNote } from '../lib/supabase';
import { playPop } from '../lib/sounds';

const COLORS = ['#FFE066', '#FFB6C1', '#B4E7CE', '#AEE3F5', '#FFD1A9', '#D9C4F0'];

interface Props {
  name: string | null;
}

export default function StickyBoard({ name }: Props) {
  const [notes, setNotes] = useState<StickyNote[]>([]);
  const [text, setText] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    const fetchNotes = () => {
      supabase
        .from('sticky_notes')
        .select('*')
        .order('created_at', { ascending: true })
        .then(({ data }) => { if (data) setNotes(data as StickyNote[]); });
    };

    fetchNotes();

    const channel = supabase
      .channel(`sticky-notes-live-${Math.random().toString(36).slice(2)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'sticky_notes' }, fetchNotes)
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  async function pinNote() {
    if (!name || !text.trim()) return;
    setPosting(true);
    const rotation = Math.round((Math.random() - 0.5) * 12 * 10) / 10;
    const { error } = await supabase
      .from('sticky_notes')
      .insert({ author: name, text: text.trim().slice(0, 140), color, rotation });
    setPosting(false);
    if (!error) {
      setText('');
      playPop();
    }
  }

  async function deleteNote(id: string) {
    const { error } = await supabase.from('sticky_notes').delete().eq('id', id);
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
        Pin Board 📌
      </h2>
      <p style={{ margin: '0 0 18px', fontSize: '0.85rem', color: '#9ca3af' }}>
        Leave a note for the group. Anyone can read it, only you can un-pin yours.
      </p>

      {name ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 22 }}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Bring your own floaties. Also I'm not making guac again."
            maxLength={140}
            rows={2}
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '2px solid #e8e0d0',
              borderRadius: 10,
              fontSize: '0.95rem',
              fontFamily: 'inherit',
              background: '#fff',
              color: 'var(--navy)',
              outline: 'none',
              resize: 'vertical',
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  title={c}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: c,
                    border: color === c ? '2px solid var(--navy)' : '2px solid transparent',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                />
              ))}
            </div>
            <button
              onClick={pinNote}
              disabled={posting || !text.trim()}
              style={{
                padding: '9px 22px',
                borderRadius: 50,
                border: 'none',
                background: posting || !text.trim() ? '#ccc' : 'var(--coral)',
                color: '#fff',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: posting || !text.trim() ? 'not-allowed' : 'pointer',
              }}
            >
              {posting ? 'Pinning…' : '📌 Pin it'}
            </button>
            <span style={{ fontSize: '0.78rem', color: '#9ca3af' }}>{text.length}/140</span>
          </div>
        </div>
      ) : (
        <p style={{ fontSize: '0.85rem', color: '#9ca3af', marginBottom: 22 }}>
          Pick your name up top to leave a note 👆
        </p>
      )}

      <div
        style={{
          background: 'radial-gradient(circle, #d8c9a8 1.5px, #e8dcc0 1.5px)',
          backgroundSize: '14px 14px',
          borderRadius: 12,
          padding: 20,
          minHeight: 140,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 18,
          alignContent: 'flex-start',
        }}
      >
        {notes.length === 0 && (
          <span style={{ fontSize: '0.85rem', color: '#9ca3af' }}>Board's empty — pin the first one!</span>
        )}
        {notes.map((n) => (
          <div
            key={n.id}
            style={{
              background: n.color,
              width: 160,
              minHeight: 130,
              padding: '14px 14px 10px',
              borderRadius: 3,
              boxShadow: '0 4px 10px rgba(0,0,0,0.18)',
              transform: `rotate(${n.rotation}deg)`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative',
            }}
          >
            {name === n.author && (
              <button
                onClick={() => deleteNote(n.id)}
                title="Un-pin"
                style={{
                  position: 'absolute',
                  top: 4,
                  right: 6,
                  background: 'none',
                  border: 'none',
                  fontSize: '0.85rem',
                  color: 'rgba(26,43,74,0.5)',
                  cursor: 'pointer',
                  padding: 2,
                }}
              >
                ×
              </button>
            )}
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--navy)', fontWeight: 600, wordBreak: 'break-word' }}>
              {n.text}
            </p>
            <span style={{ marginTop: 8, fontSize: '0.72rem', fontWeight: 700, color: 'rgba(26,43,74,0.6)' }}>
              — {n.author}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
