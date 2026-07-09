import { PARTY_DATES } from '../config';

const FORECASTS = [
  { icon: '☀️', temp: '91°F', text: '100% chance of degeneracy' },
  { icon: '🍺', temp: '88°F', text: 'Scattered beers, heavy pouring' },
  { icon: '🌊', temp: '94°F', text: 'High tide, higher vibes' },
  { icon: '🔥', temp: '97°F', text: 'Feels like the grill, personally' },
  { icon: '🕶️', temp: '89°F', text: 'Sunny with a chance of regret' },
  { icon: '🌴', temp: '92°F', text: 'Palm tree adjacent, 0% productivity' },
];

function hashIndex(str: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h % mod;
}

export default function WeatherWidget() {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 16,
        padding: '20px 24px',
        boxShadow: '0 2px 16px rgba(26,43,74,0.07)',
        flex: '1 1 260px',
      }}
    >
      <h3 style={{ margin: '0 0 14px', fontWeight: 700, fontSize: '0.95rem', color: 'var(--navy)' }}>
        Definitely Real Forecast 🌦️
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {PARTY_DATES.map((date) => {
          const forecast = FORECASTS[hashIndex(date, FORECASTS.length)];
          return (
            <div key={date} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: '1.3rem', lineHeight: 1 }}>{forecast.icon}</span>
              <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--navy)', minWidth: 66 }}>
                {date}
              </span>
              <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--coral)' }}>
                {forecast.temp}
              </span>
              <span style={{ fontSize: '0.82rem', color: '#6b7280' }}>{forecast.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
