# Phase 2 implementation record

This is a per-step implementation and handoff note for the Phase 2 storefront upgrade. It distinguishes shipped UI/code from owner-supplied assets, live services, and quality checks that still need deployment validation.

## Step-by-step before / after

| Step | Before | After in this branch |
|---|---|---|
| 1 — Motion foundation | Static homepage sections. | Lenis/ScrollTrigger motion, accessible desktop cursor and magnetic affordances, headline/section reveals, short once-per-session count-in, grain, and reduced-motion/touch handling. |
| 2 — Interactive hero | Decorative hero tee/tag. | Interactive cursor response and Memory Tag story interaction, with a lightweight reactive ink treatment. |
| 3 — Pinned Memory Tag scene | No product/tag sequence between collections and tag explainer. | Scroll-paced pinned tee/tag scene, lazy 3D placeholder GLB and compact 2D mobile/reduced-motion fallback. |
| 4 — Chapter product previews | Static chapter illustrations. | Rotatable product cards and accessible product-detail/size-guide dialogs; 3D previews use the placeholder garment model. |
| 5 — Memory Wall | No community story wall. | Draggable/zoomable wall with six clearly marked sample-photo cards using existing bundled studio imagery plus six marked story placeholders, story dialog and moderation-pending submission flow. Supabase migration and server endpoint support approved reads and pending photo submissions. |
| 6 — Make your memory | No live custom-design path. | Text/year/color/size customizer, lazy placeholder-tee 3D preview with a 2D alternative, downloadable/native-share 1080×1350 social card, and add-to-existing-cart flow. Cart, checkout and WhatsApp handoff retain the design text, year and tag number. |
| 7 — Opt-in sound | No sound setting or UI feedback sounds. | Keyboard-accessible Sound on/off control, persisted opt-in preference, off by default. Short, low-volume Web Audio tones are synthesized only on tagged UI actions after an explicit enable; no ambient/autoplay audio or audio assets are required. |
| 8 — Commerce, tag ownership/story/transfer backend | Existing local/WhatsApp/manual commerce only; no owner-accessible tag journey. | Added a private tag portal with Supabase email-link authentication, one-time tag claim codes, owner-only text/date stories, public/private timeline switch, and single-use seven-day transfer invitations bound to the recipient email. Payment-provider commerce, media/voice stories, and production connection/configuration remain outstanding. |
| 9 — 404, OG images, newsletter double opt-in | Existing polished 404 page and generated site/collection OG cards; no email capture. | Existing branded 404 and 1200×630 OG assets/metadata are retained. Added a footer email signup with explicit consent, pending-only address storage, single-use 48-hour confirmation, unsubscribe token, and explicit confirmation/unsubscribe pages. A Resend HTTP adapter is implemented but stays unavailable until a verified sender and API key are configured. |

The approved homepage structure, copy and palette remain in place; new sections extend the existing presentation rather than replacing it.

## Customizer behavior and boundaries

- The design preview stores no customer text remotely. “Share” uses Web Share for supported file-sharing browsers and otherwise downloads a PNG locally.
- “Make it real” inserts a custom line in the existing local cart. The existing checkout is still a manual WhatsApp request; no print-on-demand, payment, stock reservation or custom-order fulfillment service is connected.
- The included tee model and the SVG product thumbnail are placeholders. The Memory Tag identifier shown in the UI is a generated sample identifier, not a reserved or claimable production tag.
- Size options and price derive from the current store's sample size policy and shared tee pricing. Confirm those with the owner before taking real orders.

## Environment and Supabase setup

All Supabase variables are optional for local/demo use. Without them, the Wall uses its clearly labeled sample photos/placeholders and authenticated tag management is unavailable. In the linked account, the existing two free Supabase projects contain migrations for other products and the free-project limit has been reached; the Memory Makers Vercel project currently has no environment variables. No schema was applied to those unrelated projects. A dedicated target project or explicit approval to use an existing project is still needed before a deployment can be connected. For a deployment with the Memory Wall and tag portal enabled:

1. Apply `supabase/migrations/202612200001_memory_tag_and_wall.sql`, then `supabase/migrations/202612200002_tag_ownership_flows.sql` to the target project.
2. Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for the browser email-link sign-in, and `SUPABASE_URL` plus `SUPABASE_SERVICE_ROLE_KEY` for server APIs. The service-role key must remain server-only; never add a `NEXT_PUBLIC_` prefix to it.
3. In Supabase Auth, set the project Site URL, allow the deployed `/memory-tag/*` callback paths, and configure a production SMTP sender and email-link template. The default project mail sender may be rate-limited and is not a production email service.
4. Provision each physical tag and print its claim code. Example SQL for a new tag (run once per unused ID) returns a 48-character, 24-byte random code exactly once; provide it securely with that garment and do not store the plaintext in the app/repository:

   ```sql
   with provision as materialized (
     select encode(gen_random_bytes(24), 'hex') as code
   ), inserted as (
     insert into public.tags (tag_id, garment_reference, claim_code_hash)
     select 'MM-0001', 'Owner-supplied garment reference', encode(digest(lower(code), 'sha256'), 'hex')
     from provision
     returning tag_id
   )
   select inserted.tag_id, provision.code as one_time_claim_code
   from inserted cross join provision;
   ```

5. Current owners can create a seven-day email-bound transfer link and share it themselves. No transfer-email delivery provider is connected. Claiming and transfers require a verified Supabase Auth email matching the invite recipient.
6. Stories currently support text and an optional date; no user photo/voice upload is implemented for the private tag timeline. The public/private setting is owner-controlled; private is the default.
7. Wall photo submissions remain pending; review/approve them manually in Supabase. There is no moderation UI yet.
8. To enable newsletter storage, apply `supabase/migrations/202612200003_newsletter_double_opt_in.sql`. Add `RESEND_API_KEY` and `NEWSLETTER_FROM_EMAIL` to server environment settings, verify the sender/domain with Resend, and set `NEXT_PUBLIC_SITE_URL` to the canonical deployed URL. Until all are present, the footer form returns a setup message and sends no email. Pending addresses are not subscribers; confirmation links expire after 48 hours, and the confirmation email also carries an unsubscribe link. Subscriber/suppression records are not automatically purged; set a retention policy before launch. No newsletter campaign sending/scheduling UI is included.

The storefront's normal purchase path continues to use the configured WhatsApp handoff, not a hosted checkout. Product payment, fulfillment, and shipping integrations are not connected. Do not add real payment credentials or service keys to the repository.

## Required owner assets / decisions

- Real, production-scanned garment models or product photography, and final custom tee print/placement specifications.
- Approved Memory Wall stories/photos and story-release/moderation policy.
- A source/ownership policy for assigning, reserving, printing the one-time claim codes, claiming, transferring and retiring physical Memory Tag IDs.
- No external sound assets are used; opt-in interface tones are synthesized locally with Web Audio.
- Commerce/payment/fulfillment credentials and shipping/returns policy before any production checkout claim.
- A verified Resend sender/domain and API key, plus owner-approved newsletter consent/privacy copy. The opt-in/unsubscribe code exists, but it must be configured and legally reviewed before email collection is enabled in production.
- Confirmed product sizes, customizer price, drop dates and official brand assets; replace every `[YOUR ...]` placeholder only with owner-approved values.

## Verification snapshot for Steps 6–9

- `npm run typecheck` — passed.
- `npm test` — 170 tests across 16 files passed. Supabase tag flows and the newsletter email adapter still need configured-provider end-to-end testing.
- `npm run build` — passed.
- `git diff --check` — passed.

No Lighthouse run, browser/device matrix, WCAG audit, real Supabase deployment, <200 KB initial-JS measurement, or Core Web Vitals/performance-budget verification is claimed by this note. Run those against the deployed, asset-complete site before launch.
