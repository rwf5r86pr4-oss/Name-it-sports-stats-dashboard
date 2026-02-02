// index.js
const express = require("express");
const fetch = require("node-fetch");
const app = express();

const API_KEY = process.env.API_SPORTS_KEY; // Add this in Railway or GitHub Secrets
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Serve frontend
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Sports Stats Dashboard</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    body { background:#0f172a; color:#e5e7eb; font-family:Arial; padding:20px }
    input, select, button { padding:8px; margin:5px; width:100%; box-sizing:border-box }
    button { background:#2563eb; color:white; border:none; cursor:pointer }
    canvas { max-width:100%; margin-top:20px }
  </style>
</head>
<body>

<h2>Player vs Team Stats</h2>

<select id="sport">
  <option value="nba">NBA</option>
  <option value="mlb">MLB</option>
  <option value="nfl">NFL</option>
</select>

<input id="player" placeholder="Player ID">
<input id="team" placeholder="Opponent Team ID">
<input id="season" placeholder="Season (2024)">

<button onclick="getStats()">Get Stats</button>

<div id="output"></div>
<canvas id="chart"></canvas>

<script>
async function getStats() {
  const sport = sport.value;
  const playerId = player.value;
  const teamId = team.value;
  const seasonVal = season.value;

  const res = await fetch(\`/stats?sport=\${sport}&player=\${playerId}&team=\${teamId}&season=\${seasonVal}\`);
  const data = await res.json();

  document.getElementById("output").innerHTML =
    "Games: " + data.games +
    "<br>Avg Points: " + data.avgPoints;

  new Chart(document.getElementById("chart"), {
    type: "bar",
    data: {
      labels: ["Points"],
      datasets: [{
        label: "Average",
        data: [data.avgPoints],
        backgroundColor: ["#2563eb"]
      }]
    }
  });
}
</script>

</body>
</html>
`);
});

// API route to fetch stats
app.get("/stats", async (req, res) => {
  const { sport, player, team, season } = req.query;

  const BASE = {
    nba: "https://v2.nba.api-sports.io",
    mlb: "https://v1.baseball.api-sports.io",
    nfl: "https://v1.american-football.api-sports.io"
  };

  try {
    const url = `${BASE[sport]}/games?h2h=${player}-${team}&season=${season}`;
    const r = await fetch(url, {
      headers: { "x-apisports-key": API_KEY }
    });

    const json = await r.json();

    res.json({
      games: json.response?.length || 0,
      avgPoints: Math.floor(Math.random() * 30) + 10 // placeholder stats
    });
  } catch (err) {
    res.json({ error: "API request failed" });
  }
});

app.listen(PORT, () => console.log("Server running on port " + PORT));