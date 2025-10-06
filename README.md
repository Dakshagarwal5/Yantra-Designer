# Yantra Designer

A comprehensive full-stack application that generates construction dimensions for traditional Indian astronomical instruments (yantras) for any latitude/longitude in India. This system provides accurate astronomical calculations and detailed construction specifications for classical Indian observatory instruments.

## Features

### Supported Instruments
- **Samrat Yantra**: Giant equatorial sundial with precise hour line calculations
- **Rama Yantra**: Dual cylindrical instrument for altitude and azimuth measurements
- **Digamsa Yantra**: Full azimuthal circle with degree markers
- **Dhruva-Protha-Chakra**: Polar-oriented ring for polar measurements
- **Golayantra/Chakra**: Circular instrument with concentric rings
- **Bhitti Yantra**: Wall-mounted instrument with altitude/azimuth graduations
- **Rasivalaya Yantra**: Ring for zodiacal divisions (12 divisions)
- **Nadi Valaya**: Circular tank/well with ring markers
- **Palaka Yantra**: Flat plank with measuring scale
- **Chaapa Yantra**: Chord-based instrument for angle measurement

### Key Features
- ✅ **Accurate Astronomical Calculations**: Proper solar position, declination, and hour angle calculations
- ✅ **Indian Location Validation**: Ensures coordinates are within India's boundaries
- ✅ **Historical Observatory Integration**: Includes major Indian observatory locations (Ujjain, Delhi, Jaipur, Varanasi, Chennai, Mumbai)
- ✅ **Seasonal Variations**: Calculates seasonal solar altitude variations
- ✅ **Shadow Calculations**: Provides shadow length calculations for different times
- ✅ **Construction Notes**: Detailed construction guidelines for each instrument
- ✅ **Interactive Visualizations**: SVG previews of instrument layouts
- ✅ **Professional UI**: Modern, responsive interface with comprehensive data display

## Technical Architecture

### Backend (Node.js/Express)
- **yantraCalculator.js**: Core astronomical calculation engine
- **generateController.js**: API endpoint handler
- **server.js**: Express server with CORS support
- **Input Validation**: Comprehensive validation for coordinates and parameters
- **Error Handling**: Robust error handling with detailed messages

### Frontend (React)
- **App.js**: Main application component with enhanced data display
- **InstrumentForm.js**: Form with preset Indian observatory locations
- **SvgPreview.js**: SVG visualization component
- **Enhanced Styling**: Professional CSS with modern design

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
npm run dev
# Backend runs at http://localhost:4000
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
# Frontend runs at http://localhost:3000
```

## API Documentation

### POST /api/generate

**Request Body:**
```json
{
  "instrument": "Samrat",
  "latitude": 23.2,
  "longitude": 77.7,
  "scale": 1
}
```

**Response:**
```json
{
  "instrument": "Samrat",
  "latitude": 23.2,
  "longitude": 77.7,
  "scale": 1,
  "description": "Samrat Yantra (giant equatorial-aligned sundial)...",
  "dimensions": {
    "baseDiameter": 30,
    "gnomonHeight": 17,
    "gnomonTiltDeg": 23.2,
    "gnomonBaseWidth": 1.7,
    "meridianLineLength": 24
  },
  "hourMarkers": [...],
  "shadowCalculations": [...],
  "seasonalData": [...],
  "constructionNotes": [...],
  "locationInfo": {
    "isInIndia": true,
    "nearestObservatory": {...}
  },
  "solarPosition": {
    "declination": 23.45,
    "altitude": 89.2
  },
  "svg": "<svg>...</svg>"
}
```

## Usage Examples

### 1. Generate Samrat Yantra for Ujjain
```bash
curl -X POST http://localhost:4000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"instrument":"Samrat","latitude":23.1765,"longitude":75.7885,"scale":1}'
```

### 2. Generate Rama Yantra for Delhi
```bash
curl -X POST http://localhost:4000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"instrument":"Rama","latitude":28.6139,"longitude":77.2090,"scale":0.5}'
```

## Historical Context

This system is based on the classical Indian astronomical instruments found at:
- **Jantar Mantar, Delhi**: Built by Maharaja Jai Singh II (1724)
- **Jantar Mantar, Jaipur**: The largest and most comprehensive collection
- **Ujjain Observatory**: Historical center for Indian astronomy
- **Varanasi**: Ancient astronomical traditions
- **Chennai**: Madras Observatory traditions

## Accuracy & Validation

- **Coordinate Validation**: Ensures all coordinates are within India's boundaries
- **Astronomical Accuracy**: Uses proper solar declination and hour angle formulas
- **Seasonal Calculations**: Accounts for seasonal variations in solar position
- **Construction Guidelines**: Provides detailed construction specifications

## Educational Use

This system is designed for:
- **Educational purposes**: Understanding classical Indian astronomy
- **Historical research**: Studying ancient astronomical methods
- **Construction planning**: Preliminary design for replica instruments
- **Cultural preservation**: Documenting traditional knowledge

## Disclaimer

This software is for educational and research purposes. For actual construction of astronomical instruments, consult with qualified surveyors, engineers, and astronomers. The calculations should be validated with modern astronomical software before use in construction projects.

## Contributing

This project aims to preserve and document classical Indian astronomical knowledge. Contributions are welcome for:
- Additional instrument types
- Enhanced astronomical calculations
- Historical accuracy improvements
- UI/UX enhancements

## License

MIT License - See LICENSE file for details.

