export const protocolVersion = "2025-06-18";
export const resource = {
  uri: "https://www.hrwala.net/llms.txt",
  name: "HRwala public information",
  mimeType: "text/plain",
};
export async function rpc(message, read) {
  if (
    !message ||
    typeof message !== "object" ||
    Array.isArray(message) ||
    message.jsonrpc !== "2.0" ||
    typeof message.method !== "string"
  )
    return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid request" } };
  if (!("id" in message)) return null;
  const reply = (result) => ({ jsonrpc: "2.0", id: message.id, result });
  const error = (code, messageText) => ({
    jsonrpc: "2.0",
    id: message.id,
    error: { code, message: messageText },
  });
  switch (message.method) {
    case "initialize":
      return reply({
        protocolVersion,
        capabilities: { resources: { subscribe: false, listChanged: false } },
        serverInfo: { name: "hrwala-public", version: "1.0.0" },
      });
    case "ping":
      return reply({});
    case "resources/list":
      return reply({ resources: [resource] });
    case "resources/read":
      return message.params?.uri === resource.uri
        ? reply({ contents: [{ ...resource, text: await read() }] })
        : error(-32602, "Unknown public resource");
    default:
      return error(-32601, "Method not found");
  }
}
export async function handleMcp(req, res, read) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (
    req.headers.origin &&
    !["https://hrwala.net", "https://www.hrwala.net"].includes(req.headers.origin)
  ) {
    res.writeHead(403);
    res.end();
    return;
  }
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Accept, MCP-Protocol-Version",
    });
    res.end();
    return;
  }
  if (req.method !== "POST") {
    res.writeHead(405, { Allow: "POST, OPTIONS" });
    res.end();
    return;
  }
  if (!req.headers["content-type"]?.includes("application/json")) {
    res.writeHead(415);
    res.end();
    return;
  }
  let body = "";
  for await (const chunk of req) {
    body += chunk;
    if (Buffer.byteLength(body) > 16384) {
      res.writeHead(413);
      res.end();
      return;
    }
  }
  let response;
  try {
    response = await rpc(JSON.parse(body), read);
  } catch {
    response = { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } };
  }
  res.writeHead(response ? 200 : 202, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });
  res.end(response ? JSON.stringify(response) : undefined);
}
