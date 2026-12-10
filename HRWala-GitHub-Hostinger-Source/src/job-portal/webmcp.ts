type Tool = { name: string; description: string; inputSchema: object; execute: (input: unknown) => Promise<unknown> };
type Context = { registerTool: (tool: Tool) => unknown };
export function registerPublicAgentTools() {
  const context = (document as Document & { modelContext?: Context }).modelContext
    || (navigator as Navigator & { modelContext?: Context }).modelContext;
  if (!context) return;
  const tool: Tool = {
    name: "hrwala_public_information",
    description: "Read HRwala public services, contact details and key page links. Does not access accounts or personal data.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    async execute(input) {
      if (!input || typeof input !== "object" || Array.isArray(input) || Object.keys(input).length) return { error: "Provide an empty object." };
      const response = await fetch("/llms.txt");
      if (!response.ok) return { error: "Public information is temporarily unavailable. Visit /contact or /jobs." };
      return { content: [{ type: "text", text: await response.text() }] };
    },
  };
  try { Promise.resolve(context.registerTool(tool)).catch(error => console.warn("WebMCP registration failed", error)); }
  catch (error) { console.warn("WebMCP registration failed", error); }
}
