const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());

const API_KEY = "8fbb7f89adba4aa0991aafbe093bdefe";

app.get("/top-headlines", async (req, res) => {
  try {
    const response = await axios.get(
      "https://newsapi.org/v2/top-headlines",
      {
        params: {
          country: "us",
          pageSize: 3,
          apiKey: API_KEY
        }
      }
    );

    res.json(response.data.articles);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch headlines" });
  }
});

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
});
