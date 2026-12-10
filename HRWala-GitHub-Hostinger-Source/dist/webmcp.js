/* Register before the application bundle loads, including if React fails to start. */
(function registerPublicAgentTools() {
  "use strict";
  const context = [document.modelContext, navigator.modelContext]
    .find(candidate => candidate && typeof candidate.registerTool === "function");
  if (!context) return;
  const tool = {
    name: "hrwala_public_information",
    description: "Read HRwala public services, contact details and key page links. Does not access accounts or personal data.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    async execute(input) {
      if (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).length) {
        return { error: "Provide an empty object." };
      }
      try {
        const response = await fetch("/llms.txt", { headers: { Accept: "text/plain" } });
        if (!response.ok) return { error: "Public information is temporarily unavailable. Visit /contact or /jobs." };
        return { content: [{ type: "text", text: await response.text() }] };
      } catch {
        return { error: "Public information could not be loaded. Visit /contact or /jobs." };
      }
    },
  };
  try {
    Promise.resolve(context.registerTool(tool)).catch(error => console.warn("WebMCP registration failed", error));
  } catch (error) {
    console.warn("WebMCP registration failed", error);
  }
})();
