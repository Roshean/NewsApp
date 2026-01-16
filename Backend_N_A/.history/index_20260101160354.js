const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());

const API_KEY = "8fbb7f89adba4aa0991aafbe093bdefe";

app.get("/news", async (req, res) => {
  const { q, from, language } = req.query;

  try {
    const response = await axios.get("https://newsapi.org/v2/everything", {
      params: {
        q,
        from,
        language,
        apiKey: API_KEY
      }
    });

    res.json(response.data.articles);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch news" });
  }
});

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
});
