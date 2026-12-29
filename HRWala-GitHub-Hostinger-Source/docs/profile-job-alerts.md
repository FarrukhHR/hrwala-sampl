# Automatic profile job alerts

New candidate profiles automatically receive an alert rule with enabled/email/profileBased true and Instant frequency. This happens when the profile is saved to the database, including professional information already extracted from a CV. An existing preference row is never overwritten: explicit opt-outs and manual filters remain in force. Existing accounts are not mass-enrolled or bulk-emailed during migration.

Profile changes affecting profession, professionEntries, skillEntries or experiences enqueue matching work. New/opened jobs and changes to their skill/experience requirements also enqueue work. Education-only changes on either side do not enqueue scans. Matching work is coalesced per user, revision-aware and service-only. The existing minute scheduler processes ten profiles per run and the activity worker delivers queued messages, so backlog can add delay; Instant means no deliberate daily/weekly wait.

Matching reads only roles, skills/tools, skill practice duration and professional experience. It does not read academic entries, degree/education fields, gender, age, religion or marital status. Employment intervals are merged to prevent overlapping jobs being counted twice, future end dates are capped at the current month, and explicit profession/skill durations are supported. Minimum job experience must be met with relevant evidence; unknown written experience requirements are held back. Missing/insufficient professional data produces no automatic alert.

Skill aliases cover common spellings and tools. At least 75 percent of listed skills plus role relevance is required; explicitly listed technical skills and technologies in a title must be met. A skills-based career transition needs a stronger 90 percent match, multiple matching skills and a specific skill rather than only generic Excel/communication. Broad industry overlap alone never qualifies. Matching is conservative and deterministic; the existing CV AI helps extract supplied skills/experience, but no additional AI calls are needed for job pairing. These are relevant opportunities, not a guarantee of employer acceptance.

The processor excludes applications already submitted and jobs already emailed/queued. It atomically reserves jobs in the shared alert ledger and queues at most three job cards in one branded email. Delivery rechecks the current profile, alert settings, open job status and application history. Manually closed jobs are excluded. Past deadlines alone do not exclude an Open job, consistent with the current public/apply behavior. Canonical verified Auth email is the recipient; no client-supplied destination or CV email controls sending.

Alert settings support Instant, Daily or Weekly frequency, enable/pause, email delivery, profile-based matching and optional explicit location/type/salary/keyword filters. Existing manual filters can be used without automatic profile matching. The dashboard Jobs Alert list shares the same matcher and reloads profile/rules after saves. The email includes job links and a dashboard manage-alerts link.

Deployment:

- Apply supabase/migrations/20261229_profile_job_alerts.sql.
- Deploy activity-email-delivery; it uses the existing private scheduler and verified sender. No new API key or external provider is required.
- Publish the frontend build for the new matching list and pause/frequency controls; the automatic backend path itself does not require a frontend deploy.

Checks: check-profile-job-alerts.mjs, check-profile-job-alerts-db.mjs, check-profile-job-alerts-browser.mjs, check-profile-job-alerts-live.mjs, check-activity-email-delivery.mjs, check-activity-emails-db.mjs, check-dashboard-logic.mjs and npm run build. Live checks use a synthetic Resend delivered+label test inbox, real public job requirements without changing jobs, and delete the test account/data afterwards.
