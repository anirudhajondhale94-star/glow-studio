# Font provenance and licenses

Downloaded on **14 October 2026** from the official [Google Fonts Cormorant Garamond repository](https://github.com/google/fonts/tree/main/ofl/cormorantgaramond) and [DM Sans repository](https://github.com/google/fonts/tree/main/ofl/dmsans). Both are distributed under the SIL Open Font License 1.1. The original copyright notices and full licenses accompany the shipped fonts in `final/OFL-Cormorant-Garamond.txt` and `final/OFL-DM-Sans.txt`.

Official source binaries:

- `ofl/cormorantgaramond/CormorantGaramond[wght].ttf`
- `ofl/cormorantgaramond/CormorantGaramond-Italic[wght].ttf`
- `ofl/dmsans/DMSans[opsz,wght].ttf`

The workspace retains these originals. Deployment includes the locally instantiated, subsetted WOFF2 files below. The subsets retain Latin text, editorial punctuation and the Indian rupee symbol. DM Sans optical size is instantiated at 18. No font is synthesized for the design’s requested weights.

| File | Face | Actual weight | Bytes |
|---|---|---:|---:|
| cormorant-500.woff2 | Cormorant Garamond upright | 500 | 18,076 |
| cormorant-600.woff2 | Cormorant Garamond upright | 600 | 18,244 |
| cormorant-italic.woff2 | Cormorant Garamond italic | 500 | 18,692 |
| dm-sans-400.woff2 | DM Sans upright | 400 | 12,976 |
| dm-sans-500.woff2 | DM Sans upright | 500 | 13,204 |
| dm-sans-600.woff2 | DM Sans upright | 600 | 13,032 |

Total: **94,224 bytes**. Each source and shipped face includes U+20B9 (₹), verified through its cmap. Actual browser loading of all six faces and the rupee glyph passed. See `tests/font-results.json` and `tests/finish-results.json` in the workspace.

Fonts are self-hosted with `font-display: swap`. Only the hero’s upright display face and regular body face are preloaded. There are no active Bodoni Moda, Manrope, Google Fonts CSS or third-party font requests. Font generation is reproducible with `tests/prepare-fonts.py` and fontTools/brotli; tool dependencies and unsubsetted originals are excluded from deployment.
