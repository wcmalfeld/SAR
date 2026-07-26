// Single source of truth for the volunteer debrief questionnaire.
// Both the submission form (rendered dynamically on the frontend) and,
// later, the AI consensus prompt (Phase 5) read this same schema so the
// question set never drifts between what's asked and what's compared.
//
// Field types: "text", "textarea", "select", "radio", "time"
// `key` must be a stable, unique identifier — it's the column name inside
// the submission's answers JSON blob, and the label used when the AI
// groups answers by question across volunteers.

const QUESTIONNAIRE = [
  {
    section: "Assignment",
    fields: [
      {
        key: "search_area",
        label: "Search assignment / area covered",
        type: "textarea",
        required: true,
      },
      {
        key: "search_method",
        label: "Search method used",
        type: "select",
        options: ["Grid", "Hasty", "Sweep", "K9", "Line search", "Other"],
        required: true,
      },
      {
        key: "search_method_notes",
        label: "Search method notes",
        type: "textarea",
        required: false,
      },
      {
        key: "team_composition",
        label: "Team composition and roles",
        type: "textarea",
        required: true,
      },
    ],
  },
  {
    section: "Timing",
    fields: [
      { key: "start_time", label: "Start time", type: "time", required: true },
      { key: "end_time", label: "End time", type: "time", required: true },
    ],
  },
  {
    section: "Conditions",
    fields: [
      {
        key: "weather_terrain",
        label: "Weather and terrain conditions",
        type: "textarea",
        required: true,
      },
      {
        key: "equipment_notes",
        label: "Equipment used and any equipment issues",
        type: "textarea",
        required: false,
      },
      {
        key: "communications",
        label: "Communications",
        type: "select",
        options: ["No issues", "Minor issues", "Significant issues"],
        required: true,
      },
      {
        key: "communications_notes",
        label: "Communications notes (dead zones, coordination issues)",
        type: "textarea",
        required: false,
      },
      {
        key: "hazards",
        label: "Hazards encountered",
        type: "textarea",
        required: false,
      },
    ],
  },
  {
    section: "Findings",
    fields: [
      {
        key: "clues_found",
        label: "Clues or evidence found (location, description, who found it)",
        type: "textarea",
        required: false,
      },
      {
        key: "subject_located",
        label: "Subject located?",
        type: "radio",
        options: ["Yes", "No", "N/A"],
        required: true,
      },
      {
        key: "subject_condition_location",
        label: "Condition and location if found",
        type: "textarea",
        required: false,
      },
      {
        key: "actions_on_discovery",
        label: "Actions taken upon discovery (first aid, extraction, notification)",
        type: "textarea",
        required: false,
      },
    ],
  },
  {
    section: "Wrap-up",
    fields: [
      {
        key: "interagency_notes",
        label: "Interagency / team coordination notes",
        type: "textarea",
        required: false,
      },
      {
        key: "lessons_learned",
        label: "Lessons learned / recommendations for future searches",
        type: "textarea",
        required: false,
      },
    ],
  },
];

module.exports = { QUESTIONNAIRE };
