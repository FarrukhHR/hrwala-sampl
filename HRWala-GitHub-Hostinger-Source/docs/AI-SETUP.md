# HRwala AI setup

## Current wiring
- Main job searches (homepage and /jobs) and /candidates use `ai-search`.
- `AIChatbot` mounts once in `main.tsx`, outside scaled page layouts.
- Guests can send 4 messages total, each up to 50 characters, before signing in. A persistent server-side hashed-IP budget prevents reloads from resetting this trial. Guests sharing a public IP share this budget. Guest history is session-only; no guest messages are written to account history. Candidate profiles retain existing access rules.
- Search accepts up to 400 characters; signed-in chat accepts up to 2000. Off-topic search can transfer the prompt to the assistant.
- The database rate limiter allows 40 searches per IP/hour and 20 chat requests per user/hour. It fails closed if the limiter is missing.
- AI unavailable: ordinary search stays available. No account actions are performed automatically.

## Frontend configuration
Vite loads env files from the project root, not `src/`.
Create `.env.local` in this directory's parent (the application root):

```dotenv
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_KEY
VITE_AI_SEARCH_ENABLED=true
VITE_AI_CHAT_ENABLED=true
```
Restart Vite after changing env files. Rebuild before publishing production files.
Only public Supabase credentials and feature flags belong in VITE variables.
Never prefix OpenAI or service-role credentials with VITE_.

## Supabase configuration
Keep OPENAI_API_KEY in Edge Function secrets. Optional SEARCH_AI_MODEL and CHAT_AI_MODEL override the default model. Built-in SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are backend-only.

The existing `20261225_ai_hybrid_search_and_chat.sql` migration provides the hybrid search and chat history. Apply `20261225_ai_rate_limits.sql` after it. This also prevents clients from forging assistant history; the authenticated backend writes paired messages.
`ai-chat` verifies the JWT with auth.getUser in its handler. Guest chat uses only public job data. Apply `20261225_ai_guest_chat.sql` for guest limits. Function gateway JWT checks are disabled to support the project's current key configuration; the handler's user check remains mandatory.

Deploy only the AI functions:
```powershell
npx.cmd supabase functions deploy ai-search ai-chat --remote=tuoefnaaroqhguyuwson --use-api --yes
```

## Search indexing and maintenance
The semantic index must contain real embeddings, not just an empty embedding column.
The backfill script processes only open jobs without embeddings, in batches of 20. It reads server credentials from ignored root `.env`; it never prints them. Run it after new jobs are posted. It invokes the paid embedding API.
```powershell
node scripts/backfill-ai-job-embeddings.mjs
```
Keyword search still handles new jobs while their embeddings are pending. Existing embeddings must be invalidated/rebuilt after changing indexed job text; automatic continuous indexing is a separate maintenance task.

## Verification
```powershell
npm.cmd run build
npx.cmd deno check --no-config --node-modules-dir=none supabase/functions/ai-search/index.ts supabase/functions/ai-chat/index.ts
node scripts/check-ai-live.mjs
node scripts/check-ai-live.mjs --authenticated --auth-only
```
The authenticated test creates a temporary QA user, obtains a session through an admin-generated verification token without sending email, checks private history and forged-message rejection, and deletes the QA user in finally. It needs the ignored server `.env` and invokes the paid AI API.

## Publishing
The frontend production output is `dist/`. Backend function deployment does not publish the Hostinger frontend. Publish the built output through the site's existing release process; do not upload `.env` or source server credentials. Verify the served JS contains the chatbot and calls `ai-search` after publishing.
