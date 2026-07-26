const express = require("express");
const db = require("../db");
const { validateAnswers } = require("../validateAnswers");

const router = express.Router({ mergeParams: true });

function getMission(code) {
  return db
    .prepare("SELECT * FROM missions WHERE mission_code = ?")
    .get(code.toUpperCase());
}

// GET /api/missions/:code/submissions - volunteer names + timestamps (audit list, no answers)
router.get("/", (req, res) => {
  const mission = getMission(req.params.code);
  if (!mission) return res.status(404).json({ error: "Mission not found" });

  const submissions = db
    .prepare(
      "SELECT id, volunteer_name, submitted_at FROM submissions WHERE mission_id = ? ORDER BY submitted_at ASC"
    )
    .all(mission.id);
  res.json(submissions);
});

// POST /api/missions/:code/submissions - a volunteer submits their debrief
router.post("/", (req, res) => {
  const mission = getMission(req.params.code);
  if (!mission) return res.status(404).json({ error: "Mission not found" });

  if (mission.status !== "collecting") {
    return res.status(409).json({
      error: `Mission is no longer accepting submissions (status: ${mission.status})`,
    });
  }

  const { volunteer_name, answers } = req.body;
  if (!volunteer_name || !volunteer_name.trim()) {
    return res.status(400).json({ error: "volunteer_name is required" });
  }

  const errors = validateAnswers(answers || {});
  if (errors.length > 0) {
    return res.status(400).json({ error: "Invalid answers", details: errors });
  }

  const insert = db.prepare(`
    INSERT INTO submissions (mission_id, volunteer_name, answers_json)
    VALUES (?, ?, ?)
  `);

  let submission;
  try {
    const info = insert.run(mission.id, volunteer_name.trim(), JSON.stringify(answers));
    submission = db.prepare("SELECT * FROM submissions WHERE id = ?").get(info.lastInsertRowid);
  } catch (err) {
    if (err.message.includes("UNIQUE constraint failed")) {
      return res
        .status(409)
        .json({ error: `"${volunteer_name}" has already submitted for this mission` });
    }
    throw err;
  }

  // Phase 4 consensus trigger: once submitted count reaches the expected
  // roster size, flip the mission to ready_for_consensus. The actual AI
  // generation call is wired up in a later phase.
  const { count } = db
    .prepare("SELECT COUNT(*) AS count FROM submissions WHERE mission_id = ?")
    .get(mission.id);

  if (count >= mission.expected_volunteer_count) {
    db.prepare(
      "UPDATE missions SET status = 'ready_for_consensus' WHERE id = ?"
    ).run(mission.id);
  }

  const updatedMission = db.prepare("SELECT * FROM missions WHERE id = ?").get(mission.id);
  res.status(201).json({
    submission: { id: submission.id, volunteer_name: submission.volunteer_name, submitted_at: submission.submitted_at },
    mission_status: updatedMission.status,
    submitted_count: count,
    expected_count: mission.expected_volunteer_count,
  });
});

module.exports = router;
