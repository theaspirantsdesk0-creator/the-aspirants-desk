# Security policy

## Reporting a vulnerability

Please do not publish exploit details, credentials, private learner information, or personal data in a public issue.

Report suspected vulnerabilities privately to the project owner using the contact address published on the official website. Include:
- The affected page, endpoint, or feature.
- A short description and safe reproduction steps.
- The potential impact.
- Any suggested mitigation.

Do not access, alter, download, or disclose another learner's data while testing. Do not perform denial-of-service, credential-stuffing, or destructive testing.

## Security boundaries

- Browser configuration may contain only public Supabase project URL, publishable/anon key, and public VAPID key.
- Never commit Supabase service-role keys, provider API keys, database passwords, private VAPID keys, access tokens, or learner data.
- Enforce authorization in Supabase Row Level Security and trusted Edge Functions. Hiding a UI control is not authorization.
- Keep owner and mentor role changes server/database controlled.
- Do not expose answer keys, private notes, learner records, or AI provider secrets to unauthenticated clients.
- Validate and rate-limit public and authenticated Edge Function requests.
- Review third-party dependencies and workflow actions before upgrades.

## Scope

The Aspirant's Desk is deployed as a static GitHub Pages frontend backed by Supabase. Static frontend code and public assets can be inspected by visitors; secrets and sensitive data must never be placed there.
