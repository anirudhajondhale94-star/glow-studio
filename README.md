# GLOW STUDIO — The beauty journal

An original, local-only salon portfolio concept, redesigned in warm ivory, forest olive and restrained oxblood/rose, with Cormorant Garamond, DM Sans and nine newly selected licensed photographs. Built with HTML, CSS and vanilla JavaScript. No framework, build step, account, database or hosted service is required.

## Open the website

Open `index.html` in Chrome or Edge, or serve the folder with VS Code Live Server. From this workspace, an HTTP preview is also available with:

```powershell
node tests/preview.cjs
```

Visit `http://127.0.0.1:4173` and stop the server with Ctrl+C. This binds to the local computer and does not publish the site. Fonts and photographs are local; WhatsApp/email links require their external applications.

`dist/` contains the clean website files. `deliverables/GLOW-STUDIO-review.zip` packages that folder for review. Desktop/mobile previews are separate in `previews/`, so deployment contains no screenshots, checkpoints, original downloads or test tooling.

## Editing

- `index.html`: semantic page structure, copy, responsive photographs and native dialogs.
- `css/style.css`: semantic palette, six self-hosted font faces, layout, components, text enlargement and reduced motion.
- `js/services.js`: the shared service/category data, INR prices, IST helpers and appointment message. All six categories and 34 original services are preserved.
- `js/script.js`: navigation, category tabs, service preselection, appointment validation, WhatsApp handoff and gallery controls.
- `assets/images/credits.md` and `assets/fonts/credits.md`: provenance, usage and licenses.
- `QA.md`: actual checks, measurements and limits.
- `REDESIGN_REPORT.md`: design and functionality changes.

The generated no-JavaScript service fallback is embedded in HTML. If service data changes, update that fallback too, or regenerate it from the workspace with `node tests/build-html.cjs`. Production needs no generator.

## Appointment requests

Four fields: service, name, preferred date and preferred IST time. Elapsed times are disabled; submission compares the full selected IST instant to the current time. Options refresh on input, reopening, window focus, visibility changes and a 15-second clock tick, including midnight. A prepared draft expires when its requested time passes. These preferences do not claim live availability or opening hours.

The customer's click opens a prepared WhatsApp draft, or exposes a fallback link when the popup is blocked. The customer presses Send in WhatsApp. Optional copy and text-selection fallbacks remain available. Closing clears personal input; editing clears stale drafts.

Exact contacts: WhatsApp `918208128263`, phone `+91 82081 28263`, telephone `tel:+918208128263`, email `anirudhajondhale94@gmail.com`.

## Concept and recovery

This is a fictional Pune-inspired portfolio concept. Prices are illustrative starting prices. Stock imagery is not actual salon work or premises. Address, opening hours and live availability remain unverified. `noindex, nofollow` is retained. Nothing was published and no WhatsApp message was sent.

The immediate pre-redesign source is saved at `recovery/pre-final-redesign/`, outside `dist/`. Older checkpoints and legacy source assets remain in the workspace and are excluded from the review ZIP. No `sources/` reference directory or attached ZIP was present in the available workspace; implementation started from its latest active website files.
