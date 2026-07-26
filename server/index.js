require("dotenv").config();
const path = require("path");
const express = require("express");

require("./db"); // ensure tables exist before handling requests

const missionsRouter = require("./routes/missions");
const submissionsRouter = require("./routes/submissions");
const questionnaireRouter = require("./routes/questionnaire");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use("/api/questionnaire", questionnaireRouter);
app.use("/api/missions", missionsRouter);
app.use("/api/missions/:code/submissions", submissionsRouter);

app.use(express.static(path.join(__dirname, "..", "public")));

app.listen(PORT, () => {
  console.log(`SAR debrief app running at http://localhost:${PORT}`);
});
