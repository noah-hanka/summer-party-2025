import { useState } from 'react';
import { isMuted, setMuted } from '../lib/sounds';

export default function SoundToggle() {
  const [muted, setMutedState] = useState(isMuted());

  return (
    <button
      onClick={() => {
        const next = !muted;
        setMuted(next);
        setMutedState(next);
      }}
      title={muted ? 'Unmute sound effects' : 'Mute sound effects'}
      style={{
        position: 'absolute',
        top: 14,
        right: 16,
        background: 'rgba(255,255,255,0.15)',
        border: '1px solid rgba(255,255,255,0.4)',
        borderRadius: 8,
        padding: '5px 9px',
        fontSize: '1rem',
        color: '#fff',
        cursor: 'pointer',
        lineHeight: 1,
      }}
    >
      {muted ? '🔇' : '🔊'}
    </button>
  );
}
