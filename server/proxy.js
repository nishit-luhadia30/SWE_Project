const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
const PORT = 3001;

// Enable CORS for all origins
app.use(cors());
app.use(express.json());

// Proxy endpoint
app.post('/predict', async (req, res) => {
  try {
    console.log('Proxying request to external API:', req.body);

    const response = await axios.post(
      'https://crop-production-predictor.onrender.com/predict',
      req.body,
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 15000
      }
    );

    console.log('Response from API:', response.data);
    res.json(response.data);
  } catch (error) {
    console.error('Proxy error:', error.message);
    res.status(500).json({
      error: 'Failed to get prediction from external API',
      message: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Proxy server running on http://localhost:${PORT}`);
  console.log('Ready to proxy requests to crop-production-predictor API');
});
