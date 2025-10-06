const { calculateYantra } = require('../utils/yantraCalculator');

async function generateHandler(req, res) {
  try {
    const { instrument, latitude, longitude, scale } = req.body;

    if (!instrument || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'instrument, latitude and longitude required' });
    }

    const result = calculateYantra(instrument, Number(latitude), Number(longitude), Number(scale || 1));
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  }
}

module.exports = { generateHandler };
