const express = require("express");
const { QUESTIONNAIRE } = require("../../shared/questionnaire");

const router = express.Router();

// GET /api/questionnaire - the schema the frontend renders the form from
router.get("/", (req, res) => {
  res.json(QUESTIONNAIRE);
});

module.exports = router;
