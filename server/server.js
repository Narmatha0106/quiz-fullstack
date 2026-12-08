const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const questions = require("./questions");

const app = express();
app.use(cors());
app.use(express.json());

// Send the questions WITHOUT the correct answer
app.get("/api/questions", (req, res) => {
  res.json(questions.map(({ id, question, options }) => ({ id, question, options })));
});

// Check one answer
app.post("/api/answer", (req, res) => {
  const { id, choice } = req.body;
  const q = questions.find((x) => x.id === id);
  if (!q || !Number.isInteger(choice) || choice < 0 || choice >= q.options.length) {
    return res.status(400).json({ error: "Invalid question or choice" });
  }
  res.json({ correct: choice === q.answer, correctIndex: q.answer });
});

// In production, also serve the built React app
const clientDist = path.join(__dirname, "../client/dist");
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^(?!\/api).*/, (req, res) => res.sendFile(path.join(clientDist, "index.html")));
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
