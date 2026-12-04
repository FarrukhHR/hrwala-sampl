# Enable cross-device candidate profiles

The live project currently returns PGRST205 for hrwala_candidate_profiles: the table is missing.

1. Open the HRWala project in Supabase, then SQL Editor ? New query.
2. Copy and run `supabase/migrations/20261204_candidate_profiles.sql`.
3. After the website deploys, open My Profile once on the laptop where the completed profile exists. This uploads the existing profile automatically.
4. Open My Profile on the phone using the same account. The dashboard loads the saved profile automatically.

This migration restricts full profile records to their owner. Directory-wide access to private account payloads is not enabled.

Profile text and the stored profile photo restore across devices. Videos and CV files still use the existing browser storage and need separate cloud media storage.
