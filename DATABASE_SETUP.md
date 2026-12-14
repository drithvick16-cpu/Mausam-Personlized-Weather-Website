# MAUSAM cloud database setup

MAUSAM now includes a Supabase PostgreSQL schema and secure row-level access rules. The code keeps field observations private: another user cannot read them just because they know the site URL.

## Set up Supabase

1. Create a Supabase project and wait for it to finish provisioning.
2. In **SQL Editor**, create a new query, paste the complete contents of `supabase/schema.sql`, and run it once.
3. In **Authentication → URL Configuration**, set your deployed MAUSAM website as the Site URL. Add `https://your-domain/Mausam-2.html` as a Redirect URL. Add your local preview URL too when testing locally.
4. In **Project Settings → API**, copy the project URL and the public publishable key (or legacy anon key).
5. Put those values in `supabase-config.js`. Do not use a `service_role` or secret key in a browser file.
6. Deploy these new files with the app. The email sign-in button will send a magic link after the URL and key are configured.

## What is stored

- Account profile preferences
- The active weather location
- One farm profile per user
- Farm checklist items
- Field observations

Existing browser data stays on the device until the user signs in with the Supabase email link. After that, the current local data is copied into that user’s private cloud records.

## Before inviting real users

- Test sign-up, sign-out and the email redirect on the deployed HTTPS URL.
- In Supabase, open the Security Advisor and resolve any new warnings.
- Do not change the row-level-security policies to `using (true)`: that would make private user data readable by anyone.
