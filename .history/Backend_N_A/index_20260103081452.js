const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());

const API_KEY = "8fbb7f89adba4aa0991aafbe093bdefe";

app.get("/news", async (req, res) => {
  const { q, language } = req.query;

  try {
    const response = await axios.get(
      "https://newsapi.org/v2/everything",
      {
        params: {
          q,
          language,
          pageSize: 20,
          apiKey: API_KEY
        }
      }
    );

    res.json(response.data.articles);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch news", details: error.message });
  }
});

// Provide a top-headlines endpoint so the frontend can load initial articles
app.get('/top-headlines', async (req, res) => {
  const { category } = req.query;

  try {
    const params = {
      country: 'us',
      pageSize: 20,
      apiKey: API_KEY
    };

    if (category) {
      params.category = category;
    }

    const response = await axios.get('https://newsapi.org/v2/top-headlines', {
      params
    });

    res.json(response.data.articles);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch top headlines', details: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
