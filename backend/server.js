// backend/server.js
const express = require('express');
const cors = require('cors');
const db = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.post('/api/game/result', async (req, res) => {
  try {
    const { user_id = null, game_type, difficulty, score, response_time_ms } = req.body;
    if (!game_type || difficulty == null || score == null) {
      return res.status(400).json({ error: 'Missing fields' });
    }
    const result = await db.query(
      `INSERT INTO game_results (user_id, game_type, difficulty, score, response_time_ms)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [user_id, game_type, difficulty, score, response_time_ms]
    );
    return res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});

app.get('/api/game/recommendation', async (req, res) => {
  try {
    const user_id = req.query.user_id || null;
    const game_type = req.query.game_type || 'memory-matrix';
    let rows;
    if (user_id) {
      const q = `SELECT difficulty, score, response_time_ms, created_at
                 FROM game_results
                 WHERE user_id = $1 AND game_type = $2
                 ORDER BY created_at DESC LIMIT 5`;
      const r = await db.query(q, [user_id, game_type]);
      rows = r.rows;
    } else {
      const r = await db.query(
        `SELECT difficulty, score, response_time_ms
         FROM game_results
         WHERE game_type = $1
         ORDER BY created_at DESC LIMIT 10`, [game_type]
      );
      rows = r.rows;
    }

    let recommended = 3;
    if (rows.length > 0) {
      const avgScore = rows.reduce((s, r) => s + Number(r.score), 0) / rows.length;
      const avgDifficulty = rows.reduce((s, r) => s + Number(r.difficulty), 0) / rows.length;
      const relativePerformance = avgScore / (avgDifficulty * 2 || 1);
      if (relativePerformance > 0.8) recommended = Math.min(10, Math.round(avgDifficulty) + 1);
      else if (relativePerformance < 0.5) recommended = Math.max(1, Math.round(avgDifficulty) - 1);
      else recommended = Math.round(avgDifficulty);
    }

    return res.json({ recommendedDifficulty: recommended, basedOn: rows.length });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'server error' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend running on ${PORT}`));
