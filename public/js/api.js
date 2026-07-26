async function apiRequest(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.details ? `${data.error}: ${data.details.join("; ")}` : data.error;
    throw new Error(message || `Request failed (${res.status})`);
  }
  return data;
}

const api = {
  getQuestionnaire: () => apiRequest("/api/questionnaire"),
  listMissions: () => apiRequest("/api/missions"),
  createMission: (payload) =>
    apiRequest("/api/missions", { method: "POST", body: JSON.stringify(payload) }),
  getMission: (code) => apiRequest(`/api/missions/${encodeURIComponent(code)}`),
  closeMission: (code) =>
    apiRequest(`/api/missions/${encodeURIComponent(code)}/close`, { method: "POST" }),
  listSubmissions: (code) =>
    apiRequest(`/api/missions/${encodeURIComponent(code)}/submissions`),
  submitDebrief: (code, payload) =>
    apiRequest(`/api/missions/${encodeURIComponent(code)}/submissions`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
