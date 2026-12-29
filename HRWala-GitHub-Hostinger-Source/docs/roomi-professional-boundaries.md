# Roomi professional boundaries

Roomi remains HRwala's female AI career assistant. The server restricts her to jobs, CVs, interviews, professional development, workplace matters and HRwala support.

`roomi-boundaries.ts` handles romance, marriage proposals, flirting and common personal chatter with a short fixed professional-scope notice in English, Roman Urdu or Urdu. Other unrecognized requests receive the same notice unless they are a structured short follow-up within an established career conversation. Greetings, acknowledgments and identity questions also use fixed responses.

These replies return `ai_used: false` before OpenAI or AI search is called. They do not write chat history or career-preference memory. Existing guest character/message limits and authenticated rate limits still apply. Existing personal history is filtered out of subsequent model context; stored history is not deleted.

Normal professional replies are instructed to stay at 1-2 short sentences, preferably under 30 words, with a 45-word server-side cap before first-contact name prefixing. Explicit professional drafts may be longer. Model instructions prohibit affection, personal questions, romantic roleplay, nicknames and emojis. Legitimate requests such as marriage leave or reporting harassment remain supported.

Checks: `node scripts/check-roomi-boundaries.mjs`, `node scripts/check-roomi-memory.mjs`, and `node scripts/check-roomi-boundaries-live.mjs`. The last check creates and deletes an isolated QA account, verifies fixed replies and absent memory/history writes, then tests one genuine career response with old personal context present. `scripts/check-ai-live.mjs --auth-only --authenticated` checks existing private memory, personalized job cards and account isolation.

Deploy with the existing Supabase ai-chat function. The frontend already displays the reply contract; no frontend deployment is needed for this restriction.
