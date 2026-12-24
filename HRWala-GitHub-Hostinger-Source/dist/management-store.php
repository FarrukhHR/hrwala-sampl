<?php
// Encrypted cross-device vault API for HRwala Management Dashboard (Hostinger Apache/PHP).
declare(strict_types=1);

const HRWALA_MGMT_EMAIL = "farrukhchohdary@gmail.com";
const HRWALA_MGMT_CRED_HASH = "97e2598ab2c09ecd232d6c1bf9557ac13fa91f79bec7eb7fe0b669cd3faed175";
const HRWALA_MGMT_MAX_BODY = 524288;
const HRWALA_MGMT_MAX_ACCOUNTS = 500;
const HRWALA_MGMT_TOKEN_TTL = 2592000; // 30 days

const HRWALA_MGMT_ALLOWED_ORIGINS = [
  "https://hrwala.net",
  "https://www.hrwala.net",
  "http://localhost:5173",
  "http://localhost:8443",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:8443",
];

header("Content-Type: application/json; charset=UTF-8");
header("Cache-Control: no-store");
header("X-Content-Type-Options: nosniff");
header("Vary: Origin");

function mgmt_reply(array $body, int $status = 200): void {
  http_response_code($status);
  echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
  exit();
}

$origin = $_SERVER["HTTP_ORIGIN"] ?? "";
if ($origin !== "") {
  if (!in_array($origin, HRWALA_MGMT_ALLOWED_ORIGINS, true)) {
    mgmt_reply(["ok" => false, "error" => "Origin not allowed."], 403);
  }
  header("Access-Control-Allow-Origin: " . $origin);
}

$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
if ($method === "OPTIONS") {
  header("Access-Control-Allow-Methods: POST, OPTIONS");
  header("Access-Control-Allow-Headers: Content-Type, Authorization");
  http_response_code(204);
  exit();
}
if ($method !== "POST") {
  header("Allow: POST, OPTIONS");
  mgmt_reply(["ok" => false, "error" => "Method not allowed."], 405);
}

$raw = file_get_contents("php://input", false, null, 0, HRWALA_MGMT_MAX_BODY + 1);
if ($raw === false) {
  mgmt_reply(["ok" => false, "error" => "Unable to read request body."], 400);
}
if (strlen($raw) > HRWALA_MGMT_MAX_BODY) {
  mgmt_reply(["ok" => false, "error" => "Request payload too large."], 413);
}

$payload = json_decode($raw, true);
if (!is_array($payload)) {
  mgmt_reply(["ok" => false, "error" => "Invalid JSON payload."], 400);
}

function mgmt_base64url_encode(string $data): string {
  return rtrim(strtr(base64_encode($data), "+/", "-_"), "=");
}

function mgmt_base64url_decode(string $data): string|false {
  $padded = strtr($data, "-_", "+/");
  $mod = strlen($padded) % 4;
  if ($mod !== 0) {
    $padded .= str_repeat("=", 4 - $mod);
  }
  return base64_decode($padded, true);
}

function mgmt_vault_key(): string {
  return hash("sha256", "hrwala-mgmt-vault-key:" . HRWALA_MGMT_CRED_HASH, true);
}

function mgmt_token_key(): string {
  return hash("sha256", "hrwala-mgmt-token-key:" . HRWALA_MGMT_CRED_HASH, true);
}

function mgmt_issue_token(string $email): string {
  $now = time();
  $claims = [
    "sub" => $email,
    "iat" => $now,
    "exp" => $now + HRWALA_MGMT_TOKEN_TTL,
  ];
  $encoded = mgmt_base64url_encode(json_encode($claims, JSON_UNESCAPED_SLASHES) ?: "{}");
  $sig = mgmt_base64url_encode(hash_hmac("sha256", $encoded, mgmt_token_key(), true));
  return $encoded . "." . $sig;
}

function mgmt_verify_bearer_token(): bool {
  $header = $_SERVER["HTTP_AUTHORIZATION"] ?? $_SERVER["REDIRECT_HTTP_AUTHORIZATION"] ?? "";
  if ($header === "" && function_exists("apache_request_headers")) {
    $headers = apache_request_headers();
    foreach ($headers as $k => $v) {
      if (strtolower($k) === "authorization") {
        $header = $v;
        break;
      }
    }
  }
  if (!preg_match('/^Bearer\s+([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/', trim($header), $m)) {
    return false;
  }
  [$encoded, $sig] = explode(".", $m[1], 2);
  $expected = mgmt_base64url_encode(hash_hmac("sha256", $encoded, mgmt_token_key(), true));
  if (!hash_equals($expected, $sig)) {
    return false;
  }
  $decoded = mgmt_base64url_decode($encoded);
  if ($decoded === false) {
    return false;
  }
  $claims = json_decode($decoded, true);
  if (!is_array($claims)) {
    return false;
  }
  $sub = strtolower(trim((string) ($claims["sub"] ?? "")));
  $exp = (int) ($claims["exp"] ?? 0);
  return $sub === HRWALA_MGMT_EMAIL && $exp > time();
}

function mgmt_verify_credentials(string $email, string $password): bool {
  $normalized = strtolower(trim($email));
  if ($normalized !== HRWALA_MGMT_EMAIL) {
    return false;
  }
  $digest = hash("sha256", "hrwala-mgmt:" . $normalized . ":" . $password);
  return hash_equals(HRWALA_MGMT_CRED_HASH, $digest);
}

function mgmt_ensure_vault_dir(): string {
  $parentDir = dirname(__DIR__) . "/.hrwala-mgmt-private";
  if (@is_dir($parentDir) || @mkdir($parentDir, 0700, true)) {
    if (@is_writable($parentDir)) {
      return $parentDir;
    }
  }
  $fallbackDir = __DIR__ . "/.hrwala-mgmt-private";
  if (!@is_dir($fallbackDir)) {
    @mkdir($fallbackDir, 0700, true);
  }
  $denyFile = $fallbackDir . "/.htaccess";
  if (!@is_file($denyFile)) {
    @file_put_contents($denyFile, "Require all denied\n");
  }
  return $fallbackDir;
}

function mgmt_sanitize_str(mixed $value, int $maxLen): string {
  if (!is_string($value)) {
    return "";
  }
  return substr(trim($value), 0, $maxLen);
}

function mgmt_sanitize_account(mixed $item): ?array {
  if (!is_array($item)) {
    return null;
  }
  $email = strtolower(mgmt_sanitize_str($item["email"] ?? "", 200));
  $type = (string) ($item["type"] ?? "");
  if ($email === "" || !in_array($type, ["candidate", "company"], true)) {
    return null;
  }
  $id = mgmt_sanitize_str($item["id"] ?? "", 100);
  if ($id === "") {
    $id = bin2hex(random_bytes(16));
  }
  $account = [
    "id" => $id,
    "userId" => mgmt_sanitize_str($item["userId"] ?? "", 100),
    "email" => $email,
    "name" => mgmt_sanitize_str($item["name"] ?? "", 200) ?: $email,
    "type" => $type,
    "createdAt" => mgmt_sanitize_str($item["createdAt"] ?? "", 64) ?: gmdate("c"),
    "secret" => mgmt_sanitize_str($item["secret"] ?? "", 1024),
  ];
  $accessToken = mgmt_sanitize_str($item["accessToken"] ?? "", 8192);
  $refreshToken = mgmt_sanitize_str($item["refreshToken"] ?? "", 2048);
  if ($accessToken !== "") {
    $account["accessToken"] = $accessToken;
  }
  if ($refreshToken !== "") {
    $account["refreshToken"] = $refreshToken;
  }
  if (isset($item["emailConfirmed"])) {
    $account["emailConfirmed"] = (bool) $item["emailConfirmed"];
  }
  return $account;
}

function mgmt_read_accounts(string $vaultFile): array {
  if (!@is_file($vaultFile)) {
    return [];
  }
  $raw = @file_get_contents($vaultFile);
  if (!is_string($raw) || $raw === "") {
    return [];
  }
  $envelope = json_decode($raw, true);
  if (!is_array($envelope) || ($envelope["v"] ?? 0) !== 1) {
    return [];
  }
  $iv = mgmt_base64url_decode((string) ($envelope["iv"] ?? ""));
  $tag = mgmt_base64url_decode((string) ($envelope["tag"] ?? ""));
  $ciphertext = mgmt_base64url_decode((string) ($envelope["data"] ?? ""));
  if ($iv === false || $tag === false || $ciphertext === false) {
    return [];
  }
  $plain = openssl_decrypt(
    $ciphertext,
    "aes-256-gcm",
    mgmt_vault_key(),
    OPENSSL_RAW_DATA,
    $iv,
    $tag,
  );
  if ($plain === false) {
    return [];
  }
  $decoded = json_decode($plain, true);
  if (!is_array($decoded) || !isset($decoded["accounts"]) || !is_array($decoded["accounts"])) {
    return [];
  }
  $clean = [];
  foreach ($decoded["accounts"] as $row) {
    $sanitized = mgmt_sanitize_account($row);
    if ($sanitized !== null) {
      $clean[] = $sanitized;
    }
  }
  return array_slice($clean, 0, HRWALA_MGMT_MAX_ACCOUNTS);
}

function mgmt_write_accounts(string $vaultFile, array $accounts): bool {
  $trimmed = array_slice(array_values($accounts), 0, HRWALA_MGMT_MAX_ACCOUNTS);
  $plain = json_encode(["accounts" => $trimmed], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
  if ($plain === false) {
    return false;
  }
  $iv = random_bytes(12);
  $tag = "";
  $ciphertext = openssl_encrypt(
    $plain,
    "aes-256-gcm",
    mgmt_vault_key(),
    OPENSSL_RAW_DATA,
    $iv,
    $tag,
    "",
    16,
  );
  if ($ciphertext === false) {
    return false;
  }
  $envelope = json_encode([
    "v" => 1,
    "iv" => mgmt_base64url_encode($iv),
    "tag" => mgmt_base64url_encode($tag),
    "data" => mgmt_base64url_encode($ciphertext),
  ], JSON_UNESCAPED_SLASHES);
  if ($envelope === false) {
    return false;
  }
  $tmpFile = $vaultFile . ".tmp." . bin2hex(random_bytes(6));
  if (@file_put_contents($tmpFile, $envelope, LOCK_EX) === false) {
    return false;
  }
  @chmod($tmpFile, 0600);
  if (!@rename($tmpFile, $vaultFile)) {
    @unlink($tmpFile);
    return false;
  }
  return true;
}

function mgmt_with_vault(callable $callback): array {
  $dir = mgmt_ensure_vault_dir();
  $vaultFile = $dir . "/vault.enc";
  $lockFile = $dir . "/vault.lock";
  $lockFp = @fopen($lockFile, "c+");
  if ($lockFp === false) {
    mgmt_reply(["ok" => false, "error" => "Storage lock unavailable."], 503);
  }
  try {
    if (!flock($lockFp, LOCK_EX)) {
      mgmt_reply(["ok" => false, "error" => "Unable to lock storage."], 503);
    }
    $accounts = mgmt_read_accounts($vaultFile);
    $result = $callback($accounts, static function (array $next) use ($vaultFile): bool {
      return mgmt_write_accounts($vaultFile, $next);
    });
    return $result;
  } finally {
    @flock($lockFp, LOCK_UN);
    @fclose($lockFp);
  }
}

$action = (string) ($payload["action"] ?? "");

if ($action === "login") {
  $email = (string) ($payload["email"] ?? "");
  $password = (string) ($payload["password"] ?? "");
  if (!mgmt_verify_credentials($email, $password)) {
    mgmt_reply(["ok" => false, "error" => "Invalid email or password."], 401);
  }
  $token = mgmt_issue_token(HRWALA_MGMT_EMAIL);
  $accounts = mgmt_with_vault(static fn(array $current): array => $current);
  mgmt_reply(["ok" => true, "token" => $token, "accounts" => $accounts]);
}

if (!mgmt_verify_bearer_token()) {
  mgmt_reply(["ok" => false, "error" => "Session expired. Please log in again."], 401);
}

if ($action === "list") {
  $accounts = mgmt_with_vault(static fn(array $current): array => $current);
  mgmt_reply(["ok" => true, "accounts" => $accounts]);
}

if ($action === "upsert") {
  $incoming = mgmt_sanitize_account($payload["account"] ?? null);
  if ($incoming === null) {
    mgmt_reply(["ok" => false, "error" => "Invalid account payload."], 400);
  }
  $saved = mgmt_with_vault(static function (array $current, callable $write) use ($incoming): array {
    $existing = null;
    $filtered = [];
    foreach ($current as $item) {
      if ($item["email"] === $incoming["email"]) {
        $existing = $item;
        continue;
      }
      $filtered[] = $item;
    }
    if ($existing !== null) {
      if ($incoming["userId"] === "" && ($existing["userId"] ?? "") !== "") {
        $incoming["userId"] = $existing["userId"];
      }
      if ($incoming["secret"] === "" && ($existing["secret"] ?? "") !== "") {
        $incoming["secret"] = $existing["secret"];
      }
      if (!isset($incoming["accessToken"]) && isset($existing["accessToken"])) {
        $incoming["accessToken"] = $existing["accessToken"];
      }
      if (!isset($incoming["refreshToken"]) && isset($existing["refreshToken"])) {
        $incoming["refreshToken"] = $existing["refreshToken"];
      }
    }
    $next = array_slice(array_merge([$incoming], $filtered), 0, HRWALA_MGMT_MAX_ACCOUNTS);
    if (!$write($next)) {
      mgmt_reply(["ok" => false, "error" => "Could not save account to server storage."], 503);
    }
    return $next;
  });
  mgmt_reply(["ok" => true, "accounts" => $saved]);
}

if ($action === "merge") {
  $incomingList = $payload["accounts"] ?? null;
  if (!is_array($incomingList)) {
    mgmt_reply(["ok" => false, "error" => "Invalid accounts list."], 400);
  }
  $saved = mgmt_with_vault(static function (array $current, callable $write) use ($incomingList): array {
    $byEmail = [];
    $order = [];
    foreach ($current as $item) {
      $key = $item["email"];
      $byEmail[$key] = $item;
      $order[] = $key;
    }
    $changed = false;
    foreach ($incomingList as $rawItem) {
      $item = mgmt_sanitize_account($rawItem);
      if ($item === null) {
        continue;
      }
      $key = $item["email"];
      if (!isset($byEmail[$key])) {
        $byEmail[$key] = $item;
        $order[] = $key;
        $changed = true;
      } else {
        $existing = $byEmail[$key];
        if (($existing["userId"] ?? "") === "" && $item["userId"] !== "") {
          $existing["userId"] = $item["userId"];
          $changed = true;
        }
        if (($existing["secret"] ?? "") === "" && $item["secret"] !== "") {
          $existing["secret"] = $item["secret"];
          $changed = true;
        }
        if (!isset($existing["accessToken"]) && isset($item["accessToken"])) {
          $existing["accessToken"] = $item["accessToken"];
          $changed = true;
        }
        if (!isset($existing["refreshToken"]) && isset($item["refreshToken"])) {
          $existing["refreshToken"] = $item["refreshToken"];
          $changed = true;
        }
        $byEmail[$key] = $existing;
      }
    }
    $next = [];
    foreach ($order as $key) {
      $next[] = $byEmail[$key];
    }
    $next = array_slice($next, 0, HRWALA_MGMT_MAX_ACCOUNTS);
    if ($changed && !$write($next)) {
      mgmt_reply(["ok" => false, "error" => "Could not merge accounts on server."], 503);
    }
    return $next;
  });
  mgmt_reply(["ok" => true, "accounts" => $saved]);
}

if ($action === "delete") {
  $id = mgmt_sanitize_str($payload["id"] ?? "", 100);
  $email = strtolower(mgmt_sanitize_str($payload["email"] ?? "", 200));
  if ($id === "" && $email === "") {
    mgmt_reply(["ok" => false, "error" => "Account identifier required."], 400);
  }
  $saved = mgmt_with_vault(static function (array $current, callable $write) use ($id, $email): array {
    $next = [];
    $removed = false;
    foreach ($current as $item) {
      $matchId = $id !== "" && ($item["id"] ?? "") === $id;
      $matchEmail = $email !== "" && ($item["email"] ?? "") === $email;
      if ($matchId || $matchEmail) {
        $removed = true;
        continue;
      }
      $next[] = $item;
    }
    if ($removed && !$write($next)) {
      mgmt_reply(["ok" => false, "error" => "Could not delete account from server storage."], 503);
    }
    return $next;
  });
  mgmt_reply(["ok" => true, "accounts" => $saved]);
}

if ($action === "tokens") {
  $id = mgmt_sanitize_str($payload["id"] ?? "", 100);
  $userId = mgmt_sanitize_str($payload["userId"] ?? "", 100);
  $email = strtolower(mgmt_sanitize_str($payload["email"] ?? "", 200));
  $accessToken = mgmt_sanitize_str($payload["accessToken"] ?? "", 8192);
  $refreshToken = mgmt_sanitize_str($payload["refreshToken"] ?? "", 2048);
  if ($refreshToken === "") {
    mgmt_reply(["ok" => true]);
  }
  mgmt_with_vault(static function (array $current, callable $write) use (
    $id,
    $userId,
    $email,
    $accessToken,
    $refreshToken
  ): array {
    $changed = false;
    foreach ($current as &$item) {
      $match =
        ($id !== "" && ($item["id"] ?? "") === $id) ||
        ($userId !== "" && ($item["userId"] ?? "") !== "" && $item["userId"] === $userId) ||
        ($email !== "" && ($item["email"] ?? "") === $email);
      if ($match) {
        if ($userId !== "" && ($item["userId"] ?? "") === "") {
          $item["userId"] = $userId;
        }
        $item["accessToken"] = $accessToken;
        $item["refreshToken"] = $refreshToken;
        $changed = true;
      }
    }
    unset($item);
    if ($changed && !$write($current)) {
      mgmt_reply(["ok" => false, "error" => "Could not update account tokens."], 503);
    }
    return $current;
  });
  mgmt_reply(["ok" => true]);
}

mgmt_reply(["ok" => false, "error" => "Unknown action."], 400);
