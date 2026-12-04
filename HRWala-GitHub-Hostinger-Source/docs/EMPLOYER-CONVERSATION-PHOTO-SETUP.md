# Employer photos in conversations

The live project currently has no `hrwala_employer_profiles` table.

1. In the HRWala Supabase project, open SQL Editor and run `supabase/migrations/20261204_employer_profiles.sql`.
2. Open Company Profile once on the employer's original device, where its logo was uploaded. The existing saved logo syncs automatically.
3. Refresh Messages in the candidate dashboard. Both the conversation list and chat header display the employer logo.

The full company payload remains owner-only. Signed-in users can read only company ID, company name and logo through `hrwala_employer_logos`.
