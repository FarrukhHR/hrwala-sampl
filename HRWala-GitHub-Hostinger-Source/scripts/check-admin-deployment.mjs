const url =
  process.env.SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  "https://tuoefnaaroqhguyuwson.supabase.co";
try {
  const response = await fetch(url + "/functions/v1/admin-control", {
    method: "OPTIONS",
    headers: {
      Origin: "https://hrwala.net",
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "authorization,apikey,content-type",
    },
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 404)
    throw Error(
      "admin-control is NOT DEPLOYED. Run npm run deploy:admin from the project folder after npx supabase login.",
    );
  if (
    response.status !== 204 ||
    response.headers.get("access-control-allow-origin") !== "https://hrwala.net"
  )
    throw Error(
      "Admin endpoint is not accepting browser preflight. Redeploy admin-control with the committed supabase/config.toml.",
    );
  console.log(
    "PASS admin-control is deployed and accepts the HRWala browser origin. User login and admin membership are still required.",
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
