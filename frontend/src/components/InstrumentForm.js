import React, { useState } from 'react';

export default function InstrumentForm({ onGenerate }) {
  const [instrument, setInstrument] = useState('Samrat');
  const [latitude, setLatitude] = useState(23.2);
  const [longitude, setLongitude] = useState(77.7);
  const [scale, setScale] = useState(1);

  const instruments = [
    'Samrat','Rama','Digamsa','Dhruva-Protha-Chakra','Golayantra','Bhitti','Rasivalaya','Nadi Valaya','Palaka','Chaapa'
  ];

  const indianObservatories = [
    { name: 'Ujjain (Dongla)', lat: 23.1765, lon: 75.7885 },
    { name: 'Delhi (Jantar Mantar)', lat: 28.6139, lon: 77.2090 },
    { name: 'Jaipur (Jantar Mantar)', lat: 26.9124, lon: 75.7873 },
    { name: 'Varanasi', lat: 25.3176, lon: 82.9739 },
    { name: 'Chennai (Madras)', lat: 13.0827, lon: 80.2707 },
    { name: 'Mumbai (Bombay)', lat: 19.0760, lon: 72.8777 }
  ];

  const handleLocationSelect = (location) => {
    setLatitude(location.lat);
    setLongitude(location.lon);
  };

  return (
    <form onSubmit={(e)=>{ e.preventDefault(); onGenerate({ instrument, latitude: Number(latitude), longitude: Number(longitude), scale: Number(scale) }); }}>
      <label>Instrument
        <select value={instrument} onChange={e=>setInstrument(e.target.value)}>
        {instruments.map(i => <option key={i} value={i}>{i}</option>)}
        </select>
      </label>

      <div className="location-presets">
        <label>Quick Location Selection</label>
        <select onChange={e => {
          const selected = indianObservatories.find(obs => obs.name === e.target.value);
          if (selected) handleLocationSelect(selected);
        }}>
          <option value="">Select a location...</option>
          {indianObservatories.map(obs => (
            <option key={obs.name} value={obs.name}>{obs.name}</option>
          ))}
        </select>
      </div>

      <label>Latitude
        <input type="number" step="0.0001" value={latitude} onChange={e=>setLatitude(e.target.value)} />
      </label>

      <label>Longitude
        <input type="number" step="0.0001" value={longitude} onChange={e=>setLongitude(e.target.value)} />
      </label>

      <label>Scale (multiplier)
        <input type="number" step="0.1" min="0.1" max="10" value={scale} onChange={e=>setScale(e.target.value)} />
      </label>

      <div className="form-actions">
        <button type="submit">Generate Yantra Dimensions</button>
      </div>
    </form>
  );
}
