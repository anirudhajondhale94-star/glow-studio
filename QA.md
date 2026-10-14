# Verification — 14 October 2026

## Passed

- JavaScript syntax checks for `js/services.js` and `js/script.js`.
- All 22 existing dependency-free code checks, plus four targeted additions: same-day elapsed-time rejection, IST midnight/date validity, gallery controls/error recovery and exact comparison against the original service data. **26 total passed.**
- Real Chrome/Playwright rendering at **320, 360, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px**: no document overflow, broken active images or JavaScript errors.
- All six categories, 34 menu rows, exact original category/service data and prices, all main booking buttons, consultation/bridal preselection, menu and footer navigation, category feature links and contacts.
- Native modal opening/closing, Escape, focus containment/restoration, personal-input reset, blank-name and past-date errors, exact encoded WhatsApp message, synchronous popup isolation, blocked-popup fallback and rapid duplicate-submit protection.
- Same-day past-time validation in a browser set to America/New_York; full IST instants remain independent of browser timezone. Timer-based expiry clears prepared drafts, disables elapsed choices and advances the minimum date after IST midnight.
- Persistent mobile close button before/after form scrolling; 48×48 px at normal text size. A 390×450 reduced viewport keeps the close action visible and submit reachable. This approximates reduced keyboard space and is not a physical-device keyboard test.
- Clipboard success and denial paths with stubbed clipboard APIs; denied copying selects the complete message for manual copy. No operating-system clipboard or external message was used.
- Four-image gallery: correct preview/caption, next/previous/wrapping, keyboard arrows, native focus, loading and simulated image-error recovery.
- 200% root text enlargement at 320/390/768/1440: no document overflow; booking reflow/errors; gallery controls stay within the viewport; sticky-header clearance keeps the service heading visible. Targeted word wrapping and adaptive grids replace blanket overflow-wrap:anywhere.
- Reduced motion, skip link, semantic landmarks, unique IDs, one h1, alt text, exact email/phone links and noindex/nofollow.
- All six real font faces load with ₹. Font cmap verification confirms U+20B9 in both originals and shipped subsets. Responsive image aspect ratios match their declared dimensions.
- Representative primary, hover, selected/focused tab, link hover, invalid, error and disabled-button states: normal text ≥4.5:1 and checked control boundaries ≥3:1. This is targeted contrast testing, not a complete WCAG conformance audit. The project's 44–48 px touch target is a comfort target, not a claim about a universal WCAG AA minimum.
- With JavaScript disabled, all six categories and 34 services remain accessible through native details elements and direct WhatsApp contact.

## Measured typography

| Element | Desktop | Mobile |
|---|---:|---:|
| Body | 18 px | 17 px |
| Hero supporting copy | 20 px | 18 px |
| Primary button / navigation | 16 px | 16 px |
| Service name | 20 px | 18 px |
| Service description | 17 px | 16 px |
| Price | 19 px | 18 px |
| Form label | 16 px | 16 px |
| Input | 17 px | 16 px |
| Important notes / photo captions | 14–15 px | 14 px |

The hero is approximately 122 px at 1440 and 56 px at 390. Display type uses Cormorant Garamond; interface and body copy use DM Sans. The logo's small STUDIO descriptor is a branding element, not interface copy.

## Performance

Three fresh Chromium mobile contexts at 390×844, DPR 3, cache disabled, simulated 1.6 Mbps download / 150 ms latency / 4× CPU. Final measured LCP: **1.632, 1.456 and 1.264 seconds**; CLS: **0 in all three runs**. Served from loopback. PerformanceObserver records LCP and non-input cumulative layout shifts; this is neither Lighthouse nor real-user field performance. See `review/performance-results.json` in the package for the final run values and resource timings.

The DPR-3 mobile hero selects the 1200 px WebP, **41,388 bytes**. Its largest 1600 px variant is **65,344 bytes**. The six WOFF2 files total **94,224 bytes**. The hero is eager/high-priority with no mismatched image preload. Below-fold photos are lazy and paired mobile gallery slots use accurate sizes. Recovery, full-size source photos and unused derivatives are excluded from deployment.

## Evidence and reruns

Actual JSON evidence is in the workspace `tests/` and copied to deployment `review/`: browser, extended-browser, finish, enlarged-dialog, font and performance results. Browser captures are kept separately in `previews/` and `tests/screenshots/`.

With the loopback preview running, workspace checks can be rerun using `node tests/check-site.cjs`, `node tests/browser-qa.cjs`, `node tests/extended-browser-qa.cjs`, `node tests/finish-qa.cjs`, `node tests/check-enlarged-dialogs.cjs` and `node tests/performance.cjs`. Browser scripts use the existing local Playwright installation and Chrome executable; their paths may need adjustment on another computer. Test helpers and dependencies are deliberately excluded from the website ZIP.

## Limits

Only installed Windows Chrome was used for browser QA. Safari and Firefox were unavailable. Physical phone keyboards, mobile browser safe-area behaviour and actual WhatsApp app draft handoff were not tested. Automated messaging and clipboard APIs were stubbed, and **no WhatsApp message was sent**. Address, opening hours, final salon prices and live availability are unverified. Photos are licensed stock inspiration, not real salon results or premises. No publication occurred.

Guidance used within scope: [W3C contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [text resizing](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum), [web.dev LCP optimization](https://web.dev/articles/optimize-lcp) and [Web Vitals](https://web.dev/articles/vitals). Visual quality and the supplied palette/type decisions were judged through rendered screenshots.


