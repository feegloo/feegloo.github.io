# App support

Public URL: https://aleksanderfigiel.pl/ios-breathing-support

A responsive English form for email and message. The app name is fixed to HRV Breathing & Meditation in the submission payload. No sign-in is required.
The page posts directly to the Supabase Data API using a public publishable key.
No service-role key is exposed.

## Data

Project: `vibe-ios-app` (`gwfdnwlhonszocjizrnl`).
Table: `public.support_requests`. Fields: id, created_at, app, email, message, status.
Read and manage requests using the Supabase Table Editor.
Status can be new, in_progress or resolved.

RLS permits anonymous inserts only. Column grants restrict public inserts to app,
email and message. Public select, update and delete are revoked.
Database constraints validate field lengths and email format. A unique index limits
submissions to one request per email per UTC calendar minute.
The page also blocks concurrent submissions and contains a honeypot.
These are basic abuse controls, not a CAPTCHA or an IP-based rate limit.

Schema source: [support-schema.sql](support-schema.sql). It was applied directly to
the project; it is intended for fresh installations, not repeated execution.

## Gmail notifications

New HRV requests trigger [support-email.sql](support-email.sql) after insertion.
The trigger queues a request ID for the [support-email Edge Function](../supabase/functions/support-email/index.ts).
The function verifies the webhook token stored in Vault before reading the request.
It uses Gmail SMTP over TLS on port 465 with a fixed sender and recipient. Reply-To
is the email from the form.

Deploy the function with gateway JWT verification disabled. The function verifies
the database webhook itself. For the production project, set `GMAIL_SMTP_PASSWORD`
in Edge Function Secrets to the Gmail account's app password, then apply
`support-email.sql` once. The SQL targets the production project.

Verify by submitting a test request and checking the Gmail inbox and the
`support-email` function logs. An SMTP error leaves the support request stored
in the table. The webhook does not retry failed emails automatically.

## Local preview

From the repository root, run `python3 -m http.server 8000`, then open
http://localhost:8000/ios-breathing-support/. Submission uses the live Supabase project.
The repository's GitHub Pages workflow publishes changes on main.

## Privacy

The form stores only the submitted app name, email and message plus server-generated
ID, timestamp and status. It has no analytics scripts. The page explains that
submitted information is used to handle the support request.
