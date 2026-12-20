/* Register before the application bundle loads, including if React fails to start. */
(function registerPublicAgentTools() {
  "use strict";
  const registered = new WeakSet();
  const pending = new WeakSet();
  const tool = {
    name: "hrwala_public_information",
    description:
      "Read HRwala public services, contact details and key page links. Does not access accounts or personal data.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    async execute(input = {}, options = {}) {
      if (
        !input ||
        typeof input !== "object" ||
        Array.isArray(input) ||
        Object.keys(input).length
      ) {
        return { error: "Provide an empty object." };
      }
      try {
        const response = await fetch("/llms.txt", {
          headers: { Accept: "text/plain" },
          signal: options.signal,
        });
        if (!response.ok)
          return {
            error: "Public information is temporarily unavailable. Visit /contact or /jobs.",
          };
        return { content: [{ type: "text", text: await response.text() }] };
      } catch {
        return { error: "Public information could not be loaded. Visit /contact or /jobs." };
      }
    },
  };
  function registerAvailableTools() {
    // Browser versions expose this per-document API on different hosts.
    const context = [document.modelContext, navigator.modelContext].find(
      (candidate) => candidate && typeof candidate.registerTool === "function",
    );
    if (!context || registered.has(context) || pending.has(context)) return;
    pending.add(context);
    try {
      Promise.resolve(context.registerTool(tool))
        .then(() => {
          pending.delete(context);
          registered.add(context);
        })
        .catch((error) => {
          pending.delete(context);
          console.warn("WebMCP registration failed", error);
        });
    } catch (error) {
      pending.delete(context);
      console.warn("WebMCP registration failed", error);
    }
  }
  registerAvailableTools();
  if (typeof document.addEventListener === "function")
    document.addEventListener("DOMContentLoaded", registerAvailableTools, { once: true });
  if (typeof window !== "undefined") {
    window.addEventListener("load", registerAvailableTools, { once: true });
    window.addEventListener("pageshow", registerAvailableTools);
    // Some agent-enabled browsers inject the API after the initial script runs.
    [100, 500, 1500, 3000].forEach((delay) => window.setTimeout(registerAvailableTools, delay));
  }
})();
