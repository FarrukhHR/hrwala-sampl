<?php
// Stateless, read-only MCP transport for Apache/PHP deployments.
header("Access-Control-Allow-Origin: *");
header("Cache-Control: no-store");
header("Content-Type: application/json");
if (
  isset($_SERVER["HTTP_ORIGIN"]) &&
  !in_array($_SERVER["HTTP_ORIGIN"], ["https://hrwala.net", "https://www.hrwala.net"], true)
) {
  http_response_code(403);
  exit();
}
$method = $_SERVER["REQUEST_METHOD"];
if ($method === "OPTIONS") {
  header("Access-Control-Allow-Methods: POST, OPTIONS");
  header("Access-Control-Allow-Headers: Content-Type, Accept, MCP-Protocol-Version");
  http_response_code(204);
  exit();
}
if ($method !== "POST") {
  header("Allow: POST, OPTIONS");
  http_response_code(405);
  exit();
}
if (stripos($_SERVER["CONTENT_TYPE"] ?? "", "application/json") === false) {
  http_response_code(415);
  exit();
}
$body = file_get_contents("php://input", false, null, 0, 16385);
if (strlen($body) > 16384) {
  http_response_code(413);
  exit();
}
$message = json_decode($body);
$error = null;
if (json_last_error() !== JSON_ERROR_NONE) {
  $error = ["code" => -32700, "message" => "Parse error"];
} elseif (
  !is_object($message) ||
  ($message->jsonrpc ?? "") !== "2.0" ||
  !is_string($message->method ?? null)
) {
  $error = ["code" => -32600, "message" => "Invalid request"];
} elseif (!property_exists($message, "id")) {
  http_response_code(202);
  exit();
}
$resource = [
  "uri" => "https://www.hrwala.net/llms.txt",
  "name" => "HRwala public information",
  "mimeType" => "text/plain",
];
$result = new stdClass();
if (!$error) {
  switch ($message->method) {
    case "initialize":
      $result = [
        "protocolVersion" => "2025-06-18",
        "capabilities" => ["resources" => ["subscribe" => false, "listChanged" => false]],
        "serverInfo" => ["name" => "hrwala-public", "version" => "1.0.0"],
      ];
      break;
    case "ping":
      break;
    case "resources/list":
      $result = ["resources" => [$resource]];
      break;
    case "resources/read":
      if (($message->params->uri ?? "") === $resource["uri"]) {
        $result = [
          "contents" => [
            array_merge($resource, ["text" => file_get_contents(__DIR__ . "/llms.txt")]),
          ],
        ];
      } else {
        $error = ["code" => -32602, "message" => "Unknown public resource"];
      }
      break;
    default:
      $error = ["code" => -32601, "message" => "Method not found"];
  }
}
echo json_encode(
  array_merge(
    ["jsonrpc" => "2.0", "id" => $message->id ?? null],
    $error ? ["error" => $error] : ["result" => $result],
  ),
  JSON_UNESCAPED_SLASHES,
);
