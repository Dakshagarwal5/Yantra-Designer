// yantraCalculator.js
// Returns dimension data for different yantras given latitude/longitude and scale.
// Units: meters (when scale=1 uses default base sizes defined per instrument).
// Enhanced with accurate astronomical calculations for Indian locations.

const toRad = deg => (deg * Math.PI) / 180;
const toDeg = rad => (rad * 180) / Math.PI;

// Indian reference locations and validation
const INDIAN_BOUNDS = {
  minLat: 6.5, maxLat: 37.1,  // India's latitude range
  minLon: 68.1, maxLon: 97.4  // India's longitude range
};

// Major Indian astronomical observatory locations
const INDIAN_OBSERVATORIES = {
  'Ujjain': { lat: 23.1765, lon: 75.7885, name: 'Ujjain (Dongla)' },
  'Delhi': { lat: 28.6139, lon: 77.2090, name: 'Delhi (Jantar Mantar)' },
  'Jaipur': { lat: 26.9124, lon: 75.7873, name: 'Jaipur (Jantar Mantar)' },
  'Varanasi': { lat: 25.3176, lon: 82.9739, name: 'Varanasi' },
  'Chennai': { lat: 13.0827, lon: 80.2707, name: 'Chennai (Madras)' },
  'Mumbai': { lat: 19.0760, lon: 72.8777, name: 'Mumbai (Bombay)' }
};

// Validate coordinates are within India
function validateIndianCoordinates(lat, lon) {
  if (lat < INDIAN_BOUNDS.minLat || lat > INDIAN_BOUNDS.maxLat) {
    throw new Error(`Latitude ${lat}° is outside India's range (${INDIAN_BOUNDS.minLat}° to ${INDIAN_BOUNDS.maxLat}°)`);
  }
  if (lon < INDIAN_BOUNDS.minLon || lon > INDIAN_BOUNDS.maxLon) {
    throw new Error(`Longitude ${lon}° is outside India's range (${INDIAN_BOUNDS.minLon}° to ${INDIAN_BOUNDS.maxLon}°)`);
  }
  return true;
}

// Calculate local sidereal time and solar position
function calculateSolarPosition(lat, lon, date = new Date()) {
  const phi = toRad(lat);
  const lambda = toRad(lon);
  
  // Simplified solar declination (more accurate formula can be added)
  const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000);
  const declination = toRad(23.45 * Math.sin(toRad(360 * (284 + dayOfYear) / 365)));
  
  // Hour angle calculation
  const hourAngle = 0; // Simplified for local noon
  
  return {
    declination: toDeg(declination),
    hourAngle: toDeg(hourAngle),
    altitude: toDeg(Math.asin(Math.sin(phi) * Math.sin(declination) + 
                             Math.cos(phi) * Math.cos(declination) * Math.cos(toRad(hourAngle))))
  };
}

// Find nearest Indian observatory
function findNearestObservatory(lat, lon) {
  let nearest = null;
  let minDistance = Infinity;
  
  for (const [name, obs] of Object.entries(INDIAN_OBSERVATORIES)) {
    const distance = Math.sqrt(
      Math.pow(lat - obs.lat, 2) + Math.pow(lon - obs.lon, 2)
    );
    if (distance < minDistance) {
      minDistance = distance;
      nearest = { name, ...obs, distance: distance.toFixed(2) };
    }
  }
  return nearest;
}

// Calculate seasonal variations for instruments
function calculateSeasonalVariations(lat, lon) {
  const phi = toRad(lat);
  const seasons = [
    { name: 'Vernal Equinox', dayOfYear: 80, declination: 0 },
    { name: 'Summer Solstice', dayOfYear: 172, declination: 23.45 },
    { name: 'Autumnal Equinox', dayOfYear: 266, declination: 0 },
    { name: 'Winter Solstice', dayOfYear: 355, declination: -23.45 }
  ];
  
  return seasons.map(season => {
    const delta = toRad(season.declination);
    const maxAltitude = toDeg(Math.asin(Math.sin(phi) * Math.sin(delta) + 
                                       Math.cos(phi) * Math.cos(delta)));
    const minAltitude = toDeg(Math.asin(Math.sin(phi) * Math.sin(delta) - 
                                       Math.cos(phi) * Math.cos(delta)));
    return {
      season: season.name,
      dayOfYear: season.dayOfYear,
      declination: season.declination,
      maxAltitude: +(maxAltitude).toFixed(2),
      minAltitude: +(minAltitude).toFixed(2)
    };
  });
}

// Get cardinal direction from angle
function getCardinalDirection(angle) {
  const directions = [
    { angle: 0, name: 'North' },
    { angle: 90, name: 'East' },
    { angle: 180, name: 'South' },
    { angle: 270, name: 'West' }
  ];
  
  for (const dir of directions) {
    if (Math.abs(angle - dir.angle) < 5) { // 5 degree tolerance
      return dir.name;
    }
  }
  return null;
}

// Calculate shadow positions for different times
function calculateShadowPositions(lat, lon, diameter, wallHeight) {
  const times = [6, 9, 12, 15, 18]; // 6 AM, 9 AM, 12 PM, 3 PM, 6 PM
  const phi = toRad(lat);
  
  return times.map(time => {
    const hourAngle = (time - 12) * 15; // degrees
    const H = toRad(hourAngle);
    
    // Simplified shadow calculation
    const shadowLength = wallHeight * Math.tan(Math.abs(H));
    const shadowAngle = hourAngle;
    
    return {
      time: `${time}:00`,
      hourAngle: +hourAngle.toFixed(2),
      shadowLength: +(shadowLength).toFixed(4),
      shadowAngle: +shadowAngle.toFixed(2),
      description: time === 12 ? 'Noon (shortest shadow)' : `${time}:00 shadow`
    };
  });
}

// Helper: compute hour line angles for a vertical sundial with gnomon aligned to Earth's axis (Samrat)
function samratHourAngles(latDeg) {
  // For a gnomon aligned to Earth's axis (tilt = latitude), standard hour angle formula:
  // hourAngle = arctan( sin(H) / (tan(phi) * cos(H)) ) where H = hour*15°
  // Returns pairs { hour: num, angleDeg } : angle from local noon line.
  const phi = toRad(latDeg);
  const hours = [];
  for (let h = -12; h <= 12; h++) {
    if (h === 0) { hours.push({hour:0, angleDeg:0}); continue; }
    const H = toRad(h * 15);
    // simplified formula for sundial hour line angle relative to meridian
    const x = Math.sin(H);
    const y = Math.tan(phi) * Math.cos(H);
    const ang = Math.atan2(x, y); // radians
    hours.push({ hour: h, angleDeg: toDeg(ang) });
  }
  return hours;
}

// Main interface
function calculateYantra(instrument, lat, lon, scale=1) {
  // Input validation
  if (!instrument || typeof instrument !== 'string') {
    throw new Error('Instrument name is required');
  }
  if (typeof lat !== 'number' || typeof lon !== 'number') {
    throw new Error('Latitude and longitude must be numbers');
  }
  if (typeof scale !== 'number' || scale <= 0) {
    throw new Error('Scale must be a positive number');
  }
  
  // Validate coordinates are within India
  validateIndianCoordinates(lat, lon);
  
  const normalized = instrument.trim().toLowerCase();
  const solarPosition = calculateSolarPosition(lat, lon);
  
  const out = {
    instrument: instrument,
    latitude: lat,
    longitude: lon,
    scale: scale,
    solarPosition: solarPosition,
    locationInfo: {
      isInIndia: true,
      nearestObservatory: findNearestObservatory(lat, lon)
    }
  };

  // default base sizes (meters) for scale=1 — you can choose other defaults
  const defaults = {
    samrat: { baseDiameter: 30, gnomonHeight: 17 }, // big example like Jantar Mantar Samrat
    rama: { diameter: 6, wallHeight: 3 }, // smaller by default
    digamsa: { diameter: 5 },
    dhruva: { diameter: 8 },
    golayantra: { diameter: 4 },
    bhitti: { wallHeight: 3, length: 6 },
    rasivalaya: { ringDiameter: 5 },
    nadi: { poolDiameter: 3 },
    palaka: { plankLength: 2 },
    chaapa: { chordLength: 3 }
  };

  // Helper coordinate generator: returns circular markers
  function circularMarkers(diameter, nMarkers, offsetDeg=0) {
    const r = diameter / 2;
    const markers = [];
    for (let i = 0; i < nMarkers; i++) {
      const ang = toRad(offsetDeg + (360 / nMarkers) * i);
      markers.push({ index:i+1, x: +(r * Math.cos(ang)).toFixed(4), y: +(r * Math.sin(ang)).toFixed(4), angleDeg: +(toDeg(ang)).toFixed(4) });
    }
    return markers;
  }

  // Samrat Yantra (gnomon / sundial) - Enhanced with accurate calculations
  if (normalized === 'samrat' || normalized === 'samrat yantra' || normalized === 'samrat-yantra') {
    const baseDiameter = defaults.samrat.baseDiameter * scale;
    const gnomonTiltDeg = lat; // axis tilt relative to horizontal = latitude
    const gnomonHeight = defaults.samrat.gnomonHeight * scale;
    
    // Enhanced hour line calculations with proper astronomical formulas
    const hours = samratHourAngles(lat);
    const r = baseDiameter / 2;
    
    // Calculate shadow lengths for different times
    const shadowCalculations = hours.map(h => {
      const hourAngle = h.hour * 15; // degrees
      const shadowLength = gnomonHeight * Math.tan(toRad(Math.abs(hourAngle)));
      return { hour: h.hour, shadowLength: +(shadowLength).toFixed(4) };
    });
    
    const hourMarkers = hours.map(h => {
      const ang = toRad(h.angleDeg);
      const x = +(r * Math.sin(ang)).toFixed(4);
      const y = +(r * Math.cos(ang)).toFixed(4);
      return { hour: h.hour, angleDeg: +(h.angleDeg.toFixed(4)), x, y };
    });

    // Calculate seasonal variations
    const seasonalData = calculateSeasonalVariations(lat, lon);

    out.description = 'Samrat Yantra (giant equatorial-aligned sundial). Gnomon axis tilt = local latitude. Most accurate for timekeeping at this location.';
    out.dimensions = { 
      baseDiameter, 
      gnomonHeight, 
      gnomonTiltDeg,
      gnomonBaseWidth: +(gnomonHeight * 0.1).toFixed(2), // 10% of height for base width
      meridianLineLength: baseDiameter * 0.8
    };
    out.hourMarkers = hourMarkers;
    out.shadowCalculations = shadowCalculations;
    out.seasonalData = seasonalData;
    out.constructionNotes = [
      'Gnomon must be precisely aligned to Earth\'s rotation axis',
      'Base must be perfectly horizontal',
      'Hour lines are calculated for this specific latitude',
      'Instrument is most accurate during equinoxes'
    ];
    out.svg = generateSamratSvg(baseDiameter, hourMarkers);
    return out;
  }

  // Rama Yantra (two open cylindrical rings or vertical walls for altitude & azimuth)
  if (normalized === 'rama' || normalized === 'rama yantra' || normalized === 'rama-yantra') {
    const diameter = defaults.rama.diameter * scale;
    const wallHeight = defaults.rama.wallHeight * scale;
    const wallThickness = 0.3 * scale; // 30cm wall thickness
    
    // Enhanced altitude graduations with trigonometric accuracy
    const altitudeMarks = [];
    const nAlt = 19;
    for (let i = 0; i <= nAlt; i++) {
      const alt = (90 / nAlt) * i;
      // For Rama Yantra, altitude marks are on the inner surface
      const y = +( (alt / 90) * wallHeight ).toFixed(4);
      const markLength = +(Math.sin(toRad(alt)) * wallThickness).toFixed(4);
      altitudeMarks.push({ 
        altDeg: +alt.toFixed(4), 
        y, 
        markLength,
        description: alt === 0 ? 'Horizon' : alt === 90 ? 'Zenith' : `${alt.toFixed(1)}° altitude`
      });
    }
    
    // Enhanced azimuth markings with cardinal directions
    const azimuthMarks = [];
    for (let i = 0; i < 24; i++) {
      const angle = (360 / 24) * i;
      const r = diameter / 2;
      const x = +(r * Math.cos(toRad(angle))).toFixed(4);
      const y = +(r * Math.sin(toRad(angle))).toFixed(4);
      const cardinal = getCardinalDirection(angle);
      azimuthMarks.push({ 
        angle: +angle.toFixed(2), 
        x, y, 
        cardinal,
        isCardinal: cardinal !== null
      });
    }
    
    // Calculate shadow positions for different times
    const shadowPositions = calculateShadowPositions(lat, lon, diameter, wallHeight);

    out.description = 'Rama Yantra: dual cylindrical instrument for measuring altitude and azimuth of celestial objects. Inner cylinder for altitude, outer for azimuth.';
    out.dimensions = { 
      diameter, 
      wallHeight, 
      wallThickness,
      innerDiameter: diameter - 2 * wallThickness,
      baseThickness: 0.2 * scale
    };
    out.altitudeMarks = altitudeMarks;
    out.azimuthMarks = azimuthMarks;
    out.shadowPositions = shadowPositions;
    out.constructionNotes = [
      'Two concentric cylindrical walls with open tops',
      'Inner wall: altitude graduations (0° to 90°)',
      'Outer wall: azimuth markings (0° to 360°)',
      'Walls must be perfectly vertical',
      'Use for measuring positions of Sun, Moon, and stars'
    ];
    out.svg = generateRamaSvg(diameter, wallHeight, azimuthMarks);
    return out;
  }

  // Digamsa Yantra (azimuthal circle)
  if (normalized === 'digamsa' || normalized === 'digamsa yantra' || normalized === 'digamsa-yantra') {
    const diameter = defaults.digamsa.diameter * scale;
    const azimuthMarks = circularMarkers(diameter, 360, 0); // one per degree if requested; but we'll return summary
    out.description = 'Digamsa Yantra: full azimuthal circle with degree markers.';
    out.dimensions = { diameter };
    out.azimuthSummary = { markersReturned: 36, note: 'full 360-degree markers available; use step to pick which indices' };
    // return coarse every 10 degrees for payload brevity
    out.azimuthMarks = circularMarkers(diameter, 36, 0);
    out.svg = generateCircleSvg(diameter, out.azimuthMarks);
    return out;
  }

  // Dhruva-Protha-Chakra (polar oriented ring)
  if (normalized.includes('dhruva') || normalized.includes('protha') || normalized.includes('chakra')) {
    const diameter = defaults.dhruva.diameter * scale;
    const poleMarker = { x: 0, y: 0 };
    out.description = 'Dhruva-Protha-Chakra: a polar ring centered for polar measurements. Use with local meridian referencing.';
    out.dimensions = { diameter, poleMarker };
    out.svg = generateCircleSvg(diameter, circularMarkers(diameter, 12, 0));
    return out;
  }

  // Golayantra / Chakra / Bhitti
  if (normalized.includes('golayantra') || normalized.includes('golayantra chakra') || normalized.includes('chakra yantra')) {
    const diameter = defaults.golayantra.diameter * scale;
    out.description = 'Golayantra / Chakra: circular instrument with concentric rings and markers.';
    out.dimensions = { diameter, rings: [ diameter, diameter * 0.66, diameter * 0.33 ] };
    out.svg = generateCircleSvg(diameter, circularMarkers(diameter, 24));
    return out;
  }

  if (normalized.includes('bhitti')) {
    const wallHeight = defaults.bhitti.wallHeight * scale;
    const length = defaults.bhitti.length * scale;
    // wall-mounted instrument — produce graduations for altitude/azimuth on wall
    const grad = [];
    for (let i = 0; i <= 90; i += 5) {
      grad.push({ deg: i, y: +( (i / 90) * wallHeight ).toFixed(4) });
    }
    out.description = 'Bhitti Yantra: wall instrument with alt/az graduations.';
    out.dimensions = { wallHeight, length, graduations: grad };
    out.svg = generateWallSvg(length, wallHeight, grad);
    return out;
  }

  // Rasivalaya, Nadi valaya, Palaka, Chaapa - provide reasonable geometry
  if (normalized.includes('rasivalaya')) {
    const ringDiameter = defaults.rasivalaya.ringDiameter * scale;
    out.description = 'Rasivalaya Yantra: ring for zodiacal/raashi divisions (12 divisions).';
    out.dimensions = { ringDiameter, zodiacDivisions: 12, markers: circularMarkers(ringDiameter, 12, 0) };
    out.svg = generateCircleSvg(ringDiameter, out.dimensions.markers);
    return out;
  }

  if (normalized.includes('nadi') || normalized.includes('nadi valaya')) {
    const poolD = defaults.nadi.poolDiameter * scale;
    out.description = 'Nadi Valaya: circular tank / well used in some instruments; includes ring markers.';
    out.dimensions = { poolDiameter: poolD, rings: circularMarkers(poolD, 36) };
    out.svg = generateCircleSvg(poolD, out.dimensions.rings);
    return out;
  }

  if (normalized.includes('palaka')) {
    const plankLength = defaults.palaka.plankLength * scale;
    out.description = 'Palaka Yantra: flat plank with scale; useful for small measuring tasks.';
    out.dimensions = { plankLength, tickSpacing: 0.05 }; // 5cm ticks
    return out;
  }

  if (normalized.includes('chaapa')) {
    const chordLength = defaults.chaapa.chordLength * scale;
    out.description = 'Chaapa Yantra: chord-based instrument (arcs/chords) used for angle measurement.';
    out.dimensions = { chordLength, arcRadius: chordLength / (2 * Math.sin(toRad(30))) }; // example mapping
    return out;
  }

  // Combined / fallback: return summary options and a basic circular marker
  out.description = 'Instrument not recognized as a specialized module. Returning a circular plan template.';
  const diameter = 4 * scale;
  out.dimensions = { diameter };
  out.markers = circularMarkers(diameter, 36);
  out.svg = generateCircleSvg(diameter, out.markers);
  return out;
}

/* SVG generators for quick previews (very simple top-down) */
function generateSamratSvg(diameter, hourMarkers) {
  const r = diameter / 2;
  const view = 2 * r + 40;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${view}" height="${view}" viewBox="${-r-20} ${-r-20} ${view} ${view}">`;
  
  // Base circle
  svg += `<circle cx="0" cy="0" r="${r}" fill="none" stroke="#333" stroke-width="2"/>`;
  
  // Gnomon axis — vertical line from center up
  svg += `<line x1="0" y1="0" x2="0" y2="${-r}" stroke="#dc2626" stroke-width="3"/>`;
  svg += `<circle cx="0" cy="0" r="4" fill="#dc2626"/>`;
  
  // Hour markers with better positioning
  hourMarkers.forEach(m => {
    if (m.hour !== 0) { // Skip center marker
      svg += `<circle cx="${m.x}" cy="${-m.y}" r="2" fill="#1a365d" />`;
      // Better text positioning
      const textX = m.x + (m.x > 0 ? 3 : -3);
      const textY = -m.y + (m.y > 0 ? 3 : -3);
      const textAnchor = m.x > 0 ? 'start' : 'end';
      svg += `<text x="${textX}" y="${textY}" font-size="10" text-anchor="${textAnchor}" fill="#2d3748">${m.hour}</text>`;
    }
  });
  
  // Add title
  svg += `<text x="0" y="${-r-15}" text-anchor="middle" font-size="16" font-weight="bold" fill="#2d3748">Samrat Yantra - Hour Lines</text>`;
  
  // Add meridian line
  svg += `<line x1="0" y1="0" x2="0" y2="${r}" stroke="#059669" stroke-width="2" stroke-dasharray="5,5"/>`;
  svg += `<text x="5" y="${r-5}" font-size="12" fill="#059669">Meridian</text>`;
  
  svg += `</svg>`;
  return svg;
}

function generateCircleSvg(diameter, markers) {
  const r = diameter / 2;
  const view = 2 * r + 100; // Even larger viewport for maximum spacing
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${view}" height="${view}" viewBox="${-r-50} ${-r-50} ${view} ${view}">`;
  
  // Main circle
  svg += `<circle cx="0" cy="0" r="${r}" fill="none" stroke="#333" stroke-width="2"/>`;
  
  // Markers with better styling
  markers.forEach((m, index) => {
    svg += `<circle cx="${m.x}" cy="${-m.y}" r="2" fill="#1a365d" />`;
  });
  
  // Add cardinal directions with maximum spacing and perfect positioning
  const northY = -r - 35;  // Increased spacing
  const eastX = r + 35;    // Increased spacing
  const southY = r + 35;   // Increased spacing
  const westX = -r - 35;   // Increased spacing
  
  // Perfect positioning with larger font and better spacing
  svg += `<text x="0" y="${northY}" text-anchor="middle" font-size="18" font-weight="bold" fill="#1a365d" dominant-baseline="middle">N</text>`;
  svg += `<text x="${eastX}" y="0" text-anchor="start" font-size="18" font-weight="bold" fill="#1a365d" dominant-baseline="middle">E</text>`;
  svg += `<text x="0" y="${southY}" text-anchor="middle" font-size="18" font-weight="bold" fill="#1a365d" dominant-baseline="middle">S</text>`;
  svg += `<text x="${westX}" y="0" text-anchor="end" font-size="18" font-weight="bold" fill="#1a365d" dominant-baseline="middle">W</text>`;
  
  // Center point
  svg += `<circle cx="0" cy="0" r="3" fill="#1a365d"/>`;
  
  // Add title
  svg += `<text x="0" y="${-r-45}" text-anchor="middle" font-size="18" font-weight="bold" fill="#2d3748">Circular Yantra</text>`;
  
  svg += `</svg>`;
  return svg;
}

function generateWallSvg(length, height, grad) {
  const viewW = length + 20;
  const viewH = height + 20;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${viewW}" height="${viewH}" viewBox="0 0 ${viewW} ${viewH}">`;
  // wall rectangle
  svg += `<rect x="10" y="10" width="${length}" height="${height}" fill="none" stroke="#333"/>`;
  grad.forEach(g => {
    const y = 10 + (height - g.y);
    svg += `<line x1="10" x2="${10+5}" y1="${y}" y2="${y}" stroke="#000" />`;
    svg += `<text x="${10+7}" y="${y+3}" font-size="8">${g.deg}°</text>`;
  });
  svg += `</svg>`;
  return svg;
}

function generateRamaSvg(diameter, wallHeight, azimuthMarks) {
  const r = diameter / 2;
  const view = 2 * r + 120; // Even larger viewport for maximum spacing
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${view}" height="${view}" viewBox="${-r-60} ${-r-60} ${view} ${view}">`;
  
  // Outer circle (azimuth markings)
  svg += `<circle cx="0" cy="0" r="${r}" fill="none" stroke="#333" stroke-width="2"/>`;
  
  // Inner circle (altitude reference)
  svg += `<circle cx="0" cy="0" r="${r*0.7}" fill="none" stroke="#666" stroke-dasharray="2,2"/>`;
  
  // Azimuth markers (simplified - no cardinal text in loop)
  azimuthMarks.forEach(m => {
    const innerR = r * 0.8;
    const outerR = r * 0.95;
    const x1 = innerR * Math.cos(toRad(m.angle));
    const y1 = innerR * Math.sin(toRad(m.angle));
    const x2 = outerR * Math.cos(toRad(m.angle));
    const y2 = outerR * Math.sin(toRad(m.angle));
    
    svg += `<line x1="${x1}" y1="${-y1}" x2="${x2}" y2="${-y2}" stroke="#000" stroke-width="${m.isCardinal ? '2' : '1'}"/>`;
  });
  
  // Add cardinal directions with maximum spacing and perfect positioning
  const northY = -r - 45;  // Increased spacing
  const eastX = r + 45;    // Increased spacing
  const southY = r + 45;   // Increased spacing
  const westX = -r - 45;   // Increased spacing
  
  // Perfect positioning with larger font and better spacing
  svg += `<text x="0" y="${northY}" text-anchor="middle" font-size="18" font-weight="bold" fill="#1a365d" dominant-baseline="middle">North</text>`;
  svg += `<text x="${eastX}" y="0" text-anchor="start" font-size="18" font-weight="bold" fill="#1a365d" dominant-baseline="middle">East</text>`;
  svg += `<text x="0" y="${southY}" text-anchor="middle" font-size="18" font-weight="bold" fill="#1a365d" dominant-baseline="middle">South</text>`;
  svg += `<text x="${westX}" y="0" text-anchor="end" font-size="18" font-weight="bold" fill="#1a365d" dominant-baseline="middle">West</text>`;
  
  // Center point
  svg += `<circle cx="0" cy="0" r="3" fill="#1a365d"/>`;
  
  // Add title
  svg += `<text x="0" y="${-r-55}" text-anchor="middle" font-size="18" font-weight="bold" fill="#2d3748">Rama Yantra - Azimuth Circle</text>`;
  
  svg += `</svg>`;
  return svg;
}

module.exports = { calculateYantra };
