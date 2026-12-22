# GLOW STUDIO

[![Live site](https://img.shields.io/badge/live-demo-203C32)](https://anirudhajondhale94-star.github.io/glow-studio/)
[![Tests](https://github.com/anirudhajondhale94-star/glow-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/anirudhajondhale94-star/glow-studio/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A polished, accessible salon website concept inspired by Pune, built with semantic HTML, CSS and dependency-free JavaScript.

> **Concept only:** This is a fictional salon experience. It does not represent a real business, verified premises, opening hours or live availability.

## Features

- Responsive layout for mobile, tablet and desktop
- Six service categories with 34 services and starting prices
- India Standard Time-aware appointment drafting
- Prepared WhatsApp messages with blocked-popup fallback
- Accessible native dialogs, keyboard navigation and skip links
- Responsive gallery with keyboard controls and image-error recovery
- Local Cormorant Garamond and DM Sans fonts
- Optimized responsive WebP photography
- No framework, build dependency or runtime service required

## Preview

Open `index.html` directly, or run the local preview:

```powershell
npm run preview
```

Visit `http://127.0.0.1:4173`. Stop it with `Ctrl+C`.

## Run checks

```powershell
npm test
```

The dependency-free suite verifies service data, booking behavior, gallery interactions, HTML/CSS integrity, asset references and accessibility-oriented structure.

## Project structure

| Path | Purpose |
|---|---|
| `index.html` | Semantic page structure and no-JavaScript fallback |
| `css/style.css` | Design system, layout and responsive states |
| `js/services.js` | Service catalog, categories and shared pricing data |
| `js/script.js` | Navigation, booking, validation and gallery behavior |
| `assets/` | Local fonts, favicon and optimized images |
| `tests/` | Verification suites and local preview server |
| `QA.md` | Browser checks, measurements and known limits |
| `REDESIGN_REPORT.md` | Design and implementation record |

## Booking behavior

The appointment form validates the selected service, customer name, calendar date and full IST instant. It rejects elapsed options and prepared drafts expire when their requested time passes. Submitting opens a prepared WhatsApp draft for the customer to review and send.

This project does not claim live availability or send messages automatically. The displayed WhatsApp number is a personal demonstration contact and can be replaced for production use.

## Assets and licensing

- Photography provenance: [`assets/images/credits.md`](assets/images/credits.md)
- Font provenance and SIL licenses: [`assets/fonts/credits.md`](assets/fonts/credits.md)
- Source code: [MIT License](LICENSE)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Please report bugs or accessibility issues with enough detail to reproduce them.
