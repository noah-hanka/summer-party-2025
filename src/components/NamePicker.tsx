import { GUESTS } from '../config';

interface Props {
  selected: string | null;
  onSelect: (name: string) => void;
}

export default function NamePicker({ selected, onSelect }: Props) {
  return (
    <div>
      <h2 style={{ margin: '0 0 16px', fontSize: '1.3rem', fontWeight: 700, color: 'var(--navy)' }}>
        Who are you? 👋
      </h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {GUESTS.map((name) => {
          const active = name === selected;
          return (
            <button
              key={name}
              onClick={() => onSelect(name)}
              style={{
                padding: '8px 18px',
                borderRadius: 50,
                border: `2px solid ${active ? 'var(--coral)' : 'var(--teal)'}`,
                background: active ? 'var(--coral)' : '#fff',
                color: active ? '#fff' : 'var(--navy)',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: 'pointer',
                transition: 'all 0.15s',
                boxShadow: active ? '0 2px 12px rgba(255,107,107,0.35)' : '0 1px 4px rgba(0,0,0,0.08)',
              }}
            >
              {name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
