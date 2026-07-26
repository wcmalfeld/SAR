const express = require("express");
const db = require("../db");
const { generateMissionCode } = require("../missionCode");

const router = express.Router();

function missionWithCounts(mission) {
  const { count } = db
    .prepare("SELECT COUNT(*) AS count FROM submissions WHERE mission_id = ?")
    .get(mission.id);
  return { ...mission, submitted_count: count };
}

// GET /api/missions - dashboard list, most recent first
router.get("/", (req, res) => {
  const missions = db
    .prepare("SELECT * FROM missions ORDER BY created_at DESC")
    .all();
  res.json(missions.map(missionWithCounts));
});

// POST /api/missions - create a new mission
router.post("/", (req, res) => {
  const { name, date, location, subject_description, expected_volunteer_count } =
    req.body;

  if (!name || !date || !expected_volunteer_count) {
    return res
      .status(400)
      .json({ error: "name, date, and expected_volunteer_count are required" });
  }
  if (Number(expected_volunteer_count) < 1) {
    return res
      .status(400)
      .json({ error: "expected_volunteer_count must be at least 1" });
  }

  const insert = db.prepare(`
    INSERT INTO missions (mission_code, name, date, location, subject_description, expected_volunteer_count)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  // Extremely unlikely to collide (6 chars, 32-char alphabet), but retry just in case.
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateMissionCode();
    try {
      const info = insert.run(
        code,
        name,
        date,
        location || null,
        subject_description || null,
        expected_volunteer_count
      );
      const mission = db
        .prepare("SELECT * FROM missions WHERE id = ?")
        .get(info.lastInsertRowid);
      return res.status(201).json(missionWithCounts(mission));
    } catch (err) {
      if (!err.message.includes("UNIQUE constraint failed: missions.mission_code")) {
        throw err;
      }
      // collision on mission_code, loop and try a new one
    }
  }
  res.status(500).json({ error: "Could not generate a unique mission code, try again" });
});

// GET /api/missions/:code
router.get("/:code", (req, res) => {
  const mission = db
    .prepare("SELECT * FROM missions WHERE mission_code = ?")
    .get(req.params.code.toUpperCase());
  if (!mission) return res.status(404).json({ error: "Mission not found" });
  res.json(missionWithCounts(mission));
});

// POST /api/missions/:code/close - manual override fallback for a mission lead
router.post("/:code/close", (req, res) => {
  const mission = db
    .prepare("SELECT * FROM missions WHERE mission_code = ?")
    .get(req.params.code.toUpperCase());
  if (!mission) return res.status(404).json({ error: "Mission not found" });

  db.prepare(
    "UPDATE missions SET status = 'ready_for_consensus' WHERE id = ? AND status = 'collecting'"
  ).run(mission.id);

  const updated = db.prepare("SELECT * FROM missions WHERE id = ?").get(mission.id);
  res.json(missionWithCounts(updated));
});

module.exports = router;
