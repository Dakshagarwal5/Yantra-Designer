import React, { useState } from 'react';
import InstrumentForm from './components/InstrumentForm';
import SvgPreview from './components/SvgPreview';
import { generateYantra } from './api';

export default function App() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleGenerate(payload) {
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await generateYantra(payload);
      setResult(res);
    } catch (err) {
      setError(err.message || String(err));
    } finally { setLoading(false); }
  }

  return (
    <div className="app">
      <header>
        <h1>Yantra Designer</h1>
        <p>Generate construction dimensions of classical Indian yantras for any latitude/longitude in India.</p>
      </header>

      <main>
        <aside className="controls">
          <InstrumentForm onGenerate={handleGenerate} />
          {loading && <div className="status">Generating...</div>}
          {error && <div className="error">{error}</div>}
        </aside>

        <section className="output">
          {result ? (
            <>
              <h2>Result: {result.instrument}</h2>
              <p className="description">{result.description}</p>
              
              {result.locationInfo && (
                <div className="location-info">
                  <h3>Location Information</h3>
                  <p>Nearest Observatory: {result.locationInfo.nearestObservatory.name} 
                     (Distance: {result.locationInfo.nearestObservatory.distance}°)</p>
                </div>
              )}
              
              {result.solarPosition && (
                <div className="solar-info">
                  <h3>Solar Position</h3>
                  <p>Declination: {result.solarPosition.declination.toFixed(2)}°</p>
                  <p>Altitude: {result.solarPosition.altitude.toFixed(2)}°</p>
                </div>
              )}
              
              <div className="dimensions">
                <h3>Dimensions</h3>
                <pre className="json-output">{JSON.stringify(result.dimensions, null, 2)}</pre>
              </div>
              
              {result.constructionNotes && (
                <div className="construction-notes">
                  <h3>Construction Notes</h3>
                  <ul>
                    {result.constructionNotes.map((note, i) => <li key={i}>{note}</li>)}
                  </ul>
                </div>
              )}
              
              {result.svg && (
                <div className="svg-section">
                  <h3>Preview</h3>
                  <SvgPreview svgString={result.svg} />
                </div>
              )}
              
              {result.hourMarkers && (
                <div className="hour-markers">
                  <h3>Hour Markers</h3>
                  <table className="markers">
                    <thead><tr><th>Hour</th><th>Angle (deg)</th><th>X (m)</th><th>Y (m)</th></tr></thead>
                    <tbody>
                    {result.hourMarkers.map((m,i)=>(
                      <tr key={i}><td>{m.hour}</td><td>{m.angleDeg}</td><td>{m.x}</td><td>{m.y}</td></tr>
                    ))}
                    </tbody>
                  </table>
                </div>
              )}
              
              {result.shadowCalculations && (
                <div className="shadow-calculations">
                  <h3>Shadow Calculations</h3>
                  <table className="markers">
                    <thead><tr><th>Hour</th><th>Shadow Length (m)</th></tr></thead>
                    <tbody>
                    {result.shadowCalculations.map((s,i)=>(
                      <tr key={i}><td>{s.hour}</td><td>{s.shadowLength}</td></tr>
                    ))}
                    </tbody>
                  </table>
                </div>
              )}
              
              {result.seasonalData && (
                <div className="seasonal-data">
                  <h3>Seasonal Variations</h3>
                  <table className="markers">
                    <thead><tr><th>Season</th><th>Max Altitude</th><th>Min Altitude</th></tr></thead>
                    <tbody>
                    {result.seasonalData.map((s,i)=>(
                      <tr key={i}><td>{s.season}</td><td>{s.maxAltitude}°</td><td>{s.minAltitude}°</td></tr>
                    ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <div className="hint">Fill the form and click Generate to see dimensions and preview.</div>
          )}
        </section>
      </main>

      <footer>
        <small>Designed for educational / construction planning. Validate final plans with a qualified surveyor/engineer before building.</small>
      </footer>
    </div>
  );
}
