const { QUESTIONNAIRE } = require("../shared/questionnaire");

const ALL_FIELDS = QUESTIONNAIRE.flatMap((section) => section.fields);

// Minimal structural validation against the shared schema: required fields
// present, select/radio answers match one of the declared options.
function validateAnswers(answers) {
  const errors = [];
  if (typeof answers !== "object" || answers === null) {
    return ["answers must be an object"];
  }

  for (const field of ALL_FIELDS) {
    const value = answers[field.key];
    const isEmpty = value === undefined || value === null || value === "";

    if (field.required && isEmpty) {
      errors.push(`"${field.label}" is required`);
      continue;
    }
    if (isEmpty) continue;

    if (
      (field.type === "select" || field.type === "radio") &&
      !field.options.includes(value)
    ) {
      errors.push(`"${field.label}" must be one of: ${field.options.join(", ")}`);
    }
  }

  return errors;
}

module.exports = { validateAnswers };
