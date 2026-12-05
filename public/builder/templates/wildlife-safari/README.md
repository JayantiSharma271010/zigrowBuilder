# Zigrow Wildlife Safari | Design-to-Code Test 3

Reference: `wildlife-safari-07.jpg` supplied in chat. This is an independent test build, not a change to the GitHub repository. The reference itself is not embedded as a page background.

## Preview

Serve this folder using a local server such as `python -m http.server 8000`, then visit `http://localhost:8000`.

## Files

- `index.html` with semantic sections and Zigrow data markers
- `css/style.scss` source written in CSS-compatible SCSS syntax
- `css/style.css` matching runnable CSS
- `js/script.js` accessible responsive menu, scroll and optional GSAP interactions
- `assets/unsplash-sources.md` photo credits and source pages
- `LICENSE.md` based on the existing Zigrow template license

## Images

The selected Unsplash photographs are bundled as local WebP assets in `assets/images/`; no API key or build-time image search is needed. Network access is still needed for the hosted fonts, Bootstrap assets and optional GSAP animation library.

## Builder and content

The page uses `data-section`, `data-btn`, `data-logo`, `clonable-card` and `data-zg-editable=surface` where applicable. `clonable-card` full-frame photo tiles use the first direct child div as the CSS-background owner. Images used as ordinary content stay semantic `<img>` tags.

Some visible contact information is reference-derived. Social links currently navigate to the contact section and must be replaced with approved brand profiles when supplied. Booking CTAs lead to Contact. No actual bookings are processed.

## Verification limits

Browser layout and interaction tests in isolation do not establish actual Zigrow Builder clone/add-icon/form parity. Visual-similarity claims require equivalent matched-viewport comparison.
