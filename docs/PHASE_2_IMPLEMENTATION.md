# Phase 2 implementation record

This is a per-step implementation and handoff note for the Phase 2 storefront upgrade. It distinguishes shipped UI/code from owner-supplied assets, live services, and quality checks that still need deployment validation.

## Step-by-step before / after

| Step | Before | After in this branch |
|---|---|---|
| 1 — Motion foundation | Static homepage sections. | Lenis/ScrollTrigger motion, accessible desktop cursor and magnetic affordances, headline/section reveals, short once-per-session count-in, grain, and reduced-motion/touch handling. |
| 2 — Interactive hero | Decorative hero tee/tag. | Interactive cursor response and Memory Tag story interaction, with a lightweight reactive ink treatment. |
| 3 — Pinned Memory Tag scene | No product/tag sequence between collections and tag explainer. | Scroll-paced pinned tee/tag scene, lazy 3D placeholder GLB and compact 2D mobile/reduced-motion fallback. |
| 4 — Chapter product previews | Static chapter illustrations. | Rotatable product cards and accessible product-detail/size-guide dialogs; 3D previews use the placeholder garment model. |
| 5 — Memory Wall | No community story wall. | Draggable/zoomable wall with 12 explicitly marked placeholders, story dialog and moderation-pending submission flow. Supabase migration and server endpoint support approved reads and pending photo submissions. |
| 6 — Make your memory | No live custom-design path. | Text/year/color/size customizer, lazy placeholder-tee 3D preview with a 2D alternative, downloadable/native-share 1080×1350 social card, and add-to-existing-cart flow. Cart, checkout and WhatsApp handoff retain the design text, year and tag number. |
| 7 — Opt-in sound | No sound setting or UI feedback sounds. | Keyboard-accessible Sound on/off control, persisted opt-in preference, off by default. Short, low-volume Web Audio tones are synthesized only on tagged UI actions after an explicit enable; no ambient/autoplay audio or audio assets are required. |
| 8 — Commerce, tag ownership/story/transfer backend | Existing local/WhatsApp/manual commerce only. | The prior Memory Tag/Wall migration provides initial owner, tag, story and wall tables. Payment-provider commerce, tag claim/story/transfer user flows, and production integration are not implemented. |
| 9 — 404, OG images, newsletter double opt-in | Existing site surfaces. | Not completed as a Phase 2 step. Existing 404/metadata assets remain; no newsletter provider or double opt-in flow is connected. |

The approved homepage structure, copy and palette remain in place; new sections extend the existing presentation rather than replacing it.

## Customizer behavior and boundaries

- The design preview stores no customer text remotely. “Share” uses Web Share for supported file-sharing browsers and otherwise downloads a PNG locally.
- “Make it real” inserts a custom line in the existing local cart. The existing checkout is still a manual WhatsApp request; no print-on-demand, payment, stock reservation or custom-order fulfillment service is connected.
- The included tee model and the SVG product thumbnail are placeholders. The Memory Tag identifier shown in the UI is a generated sample identifier, not a reserved or claimable production tag.
- Size options and price derive from the current store's sample size policy and shared tee pricing. Confirm those with the owner before taking real orders.

## Environment and Supabase setup

All Supabase variables are optional for local/demo use. Without them, the wall uses its clearly labeled placeholders and post submission reports that live submission setup is missing. For live Memory Wall behavior:

1. Apply `supabase/migrations/202612200001_memory_tag_and_wall.sql` to the target Supabase project.
2. Set `SUPABASE_URL` (or `NEXT_PUBLIC_SUPABASE_URL`) and `SUPABASE_SERVICE_ROLE_KEY` in the server deployment environment. Keep the service-role key server-only; never prefix it with `NEXT_PUBLIC_`.
3. The SQL creates a private image bucket and RLS-backed owner/tag/story/wall-post tables. Wall submissions stay pending; manually review/approve them in Supabase. There is no moderation UI yet.

The storefront's normal purchase path continues to use the configured WhatsApp handoff, not a hosted checkout. Do not add real payment credentials or keys to the repository.

## Required owner assets / decisions

- Real, production-scanned garment models or product photography, and final custom tee print/placement specifications.
- Approved Memory Wall stories/photos and story-release/moderation policy.
- A source/ownership policy for assigning, reserving, claiming, transferring and retiring physical Memory Tag IDs.
- Sound effect files and permission/license for them before Step 7.
- Commerce/payment/fulfillment credentials and shipping/returns policy before any production checkout claim.
- Newsletter/email provider, consent copy, unsubscribe and double-opt-in implementation before Step 9.
- Confirmed product sizes, customizer price, drop dates and official brand assets; replace every `[YOUR ...]` placeholder only with owner-approved values.

## Verification snapshot for Steps 6–7

- `npm run typecheck` — passed.
- `npm test` — 165 tests across 15 files passed.
- `npm run build` — passed.
- `git diff --check` — passed.

No Lighthouse run, browser/device matrix, WCAG audit, real Supabase deployment, <200 KB initial-JS measurement, or Core Web Vitals/performance-budget verification is claimed by this note. Run those against the deployed, asset-complete site before launch.
