<?php
// Dynamic Open Graph / SEO metadata renderer for newly posted jobs on Apache/PHP deployments.
$method = $_SERVER["REQUEST_METHOD"] ?? "GET";
if ($method !== "GET" && $method !== "HEAD") {
  header("Allow: GET, HEAD");
  http_response_code(405);
  header("Content-Type: text/plain; charset=UTF-8");
  echo "Method not allowed";
  exit();
}

$templatePath = __DIR__ . "/job-detail.html";
if (!is_file($templatePath)) {
  http_response_code(404);
  header("Content-Type: text/plain; charset=UTF-8");
  echo "Not found";
  exit();
}

$html = file_get_contents($templatePath);
if ($html === false) {
  http_response_code(500);
  exit();
}

function hrwala_esc(string $value): string {
  return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, "UTF-8");
}

function hrwala_clean_title(string $title): string {
  $title = preg_replace('/\bR&M Engineeer\b/i', 'R&M Engineer', $title) ?? $title;
  return preg_replace('/\bAl Automation Specialist\b/', 'AI Automation Specialist', $title) ?? $title;
}

function hrwala_job_path(string $id, string $title, string $company, string $location): string {
  $parts = array_filter([hrwala_clean_title($title), $company, $location], fn($v) => $v !== "");
  $slug = strtolower(implode("-", $parts));
  $slug = preg_replace('/[^a-z0-9]+/', '-', $slug) ?? "";
  $slug = trim($slug, "-");
  $slug = substr($slug, 0, 150);
  return "/jobs/" . $slug . "--" . rawurlencode($id);
}

function hrwala_replace_regex(string $pattern, string $replacement, string $subject): string {
  $result = preg_replace_callback($pattern, static fn() => $replacement, $subject, 1);
  return is_string($result) ? $result : $subject;
}

function hrwala_fetch_job(string $id): ?array {
  $cacheFile = rtrim(sys_get_temp_dir(), "/\\") . "/hrwala_job_og_" . sha1($id) . ".json";
  if (is_file($cacheFile) && (time() - @filemtime($cacheFile)) < 60) {
    $cached = @file_get_contents($cacheFile);
    if (is_string($cached)) {
      $decoded = json_decode($cached, true);
      if (is_array($decoded)) {
        return $decoded["job"] ?? null;
      }
    }
  }

  $api = "https://tuoefnaaroqhguyuwson.supabase.co";
  $key = "sb_publishable_o8mNxrNvN4GtAHpSoSTrOA_X9gNe0Y_";
  $url =
    $api .
    "/rest/v1/hrwala_jobs?select=id,status,created_at,updated_at,payload&id=eq." .
    rawurlencode($id) .
    "&status=eq.Open&limit=1";

  $raw = false;
  if (function_exists("curl_init")) {
    $ch = curl_init($url);
    if ($ch !== false) {
      curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ["apikey: " . $key, "Accept: application/json"],
        CURLOPT_CONNECTTIMEOUT => 2,
        CURLOPT_TIMEOUT => 4,
        CURLOPT_SSL_VERIFYPEER => true,
      ]);
      $resp = curl_exec($ch);
      $code = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
      curl_close($ch);
      if (is_string($resp) && $code >= 200 && $code < 300) {
        $raw = $resp;
      }
    }
  } else {
    $ctx = stream_context_create([
      "http" => [
        "method" => "GET",
        "header" => "apikey: " . $key . "\r\nAccept: application/json\r\n",
        "timeout" => 4,
      ],
    ]);
    $raw = @file_get_contents($url, false, $ctx);
  }

  if (!is_string($raw) || $raw === "") {
    return null;
  }

  $rows = json_decode($raw, true);
  if (!is_array($rows) || empty($rows[0]) || !is_array($rows[0])) {
    @file_put_contents($cacheFile, json_encode(["job" => null]), LOCK_EX);
    return null;
  }

  $row = $rows[0];
  $payload = is_array($row["payload"] ?? null) ? $row["payload"] : [];
  $tz = new DateTimeZone("Asia/Karachi");
  $today = (new DateTimeImmutable("now", $tz))->format("Y-m-d");
  $timeline = (string) ($payload["timeline"] ?? "");
  if ($timeline !== "" && $timeline < $today) {
    @file_put_contents($cacheFile, json_encode(["job" => null]), LOCK_EX);
    return null;
  }

  $record = $payload;
  $record["id"] = (string) ($row["id"] ?? $id);
  $record["jobTitle"] = hrwala_clean_title((string) ($payload["jobTitle"] ?? ""));
  $record["postedAt"] = (string) ($row["created_at"] ?? "");
  $record["updatedAt"] = (string) ($row["updated_at"] ?? $record["postedAt"]);
  $record["status"] = (string) ($row["status"] ?? "Open");

  @file_put_contents($cacheFile, json_encode(["job" => $record]), LOCK_EX);
  return $record;
}

$rawId = "";
if (isset($_GET["job"]) && is_string($_GET["job"])) {
  $rawId = trim($_GET["job"]);
} elseif (isset($_GET["slug"]) && is_string($_GET["slug"])) {
  $slugParam = $_GET["slug"];
  $pos = strrpos($slugParam, "--");
  if ($pos !== false) {
    $rawId = trim(rawurldecode(substr($slugParam, $pos + 2)));
  }
}

$job = null;
if ($rawId !== "" && preg_match('/^[A-Za-z0-9_-]{8,80}$/', $rawId) === 1) {
  $job = hrwala_fetch_job($rawId);
}

if (is_array($job) && !empty($job["jobTitle"])) {
  $jobTitle = (string) $job["jobTitle"];
  $companyName = trim((string) ($job["companyName"] ?? ""));
  $location = trim((string) ($job["location"] ?? ""));
  $jobType = trim((string) ($job["jobType"] ?? ""));
  $salaryRange = trim((string) ($job["salaryRange"] ?? ""));

  $ogTitle = $companyName !== "" ? $jobTitle . " at " . $companyName : $jobTitle;
  $pageTitle = $ogTitle . " | HRwala";
  $locationPart = $location !== "" ? ", " . $location : "";
  $typePart = $jobType !== "" ? ". " . $jobType : "";
  $salaryPart = $salaryRange !== "" ? ". " . $salaryRange : ". View details and apply on HRwala.";
  $description = $ogTitle . $locationPart . $typePart . $salaryPart;
  $canonical = "https://www.hrwala.net" . hrwala_job_path((string) $job["id"], $jobTitle, $companyName, $location);
  $image = "https://www.hrwala.net/job-share-logo.png";

  $html = hrwala_replace_regex('/<title>.*?<\/title>/is', '<title>' . hrwala_esc($pageTitle) . '</title>', $html);
  $html = hrwala_replace_regex(
    '/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i',
    '<meta name="description" content="' . hrwala_esc($description) . '" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i',
    '<meta name="robots" content="index, follow" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i',
    '<link rel="canonical" href="' . hrwala_esc($canonical) . '" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i',
    '<meta property="og:title" content="' . hrwala_esc($ogTitle) . '" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i',
    '<meta property="og:description" content="' . hrwala_esc($description) . '" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i',
    '<meta property="og:url" content="' . hrwala_esc($canonical) . '" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i',
    '<meta property="og:image" content="' . hrwala_esc($image) . '" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/?>/i',
    '<meta property="og:image:secure_url" content="' . hrwala_esc($image) . '" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<meta\s+property="og:image:type"\s+content="[^"]*"\s*\/?>/i',
    '<meta property="og:image:type" content="image/png" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<meta\s+property="og:image:width"\s+content="[^"]*"\s*\/?>/i',
    '<meta property="og:image:width" content="512" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<meta\s+property="og:image:height"\s+content="[^"]*"\s*\/?>/i',
    '<meta property="og:image:height" content="512" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i',
    '<meta property="og:image:alt" content="' . hrwala_esc($ogTitle) . '" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i',
    '<meta name="twitter:title" content="' . hrwala_esc($ogTitle) . '" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i',
    '<meta name="twitter:description" content="' . hrwala_esc($description) . '" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i',
    '<meta name="twitter:image" content="' . hrwala_esc($image) . '" />',
    $html,
  );
  $html = hrwala_replace_regex(
    '/<link\s+rel="image_src"\s+href="[^"]*"\s*\/?>/i',
    '<link rel="image_src" href="' . hrwala_esc($image) . '" />',
    $html,
  );

  $json = json_encode($job, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
  if (is_string($json)) {
    $html = hrwala_replace_regex(
      '/(<script\s+id="hrwala-public-job"[^>]*>)[\s\S]*?(<\/script>)/i',
      '<script id="hrwala-public-job" type="application/json">' . $json . '</script>',
      $html,
    );
  }
}

header("Content-Type: text/html; charset=UTF-8");
header("Cache-Control: no-cache, max-age=0, must-revalidate");
if ($method === "HEAD") {
  exit();
}
echo $html;
