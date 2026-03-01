# Specification

## Summary
**Goal:** Make the Dynamic Wallpaper app installable as a PWA on iOS and Android mobile devices.

**Planned changes:**
- Add a `manifest.json` to `frontend/public` with app name, short name, theme color, background color, `display: standalone`, start URL, and references to 192x192 and 512x512 icons
- Link the manifest in `frontend/index.html` via a `<link rel="manifest">` tag
- Register a service worker (`sw.js`) that caches the app shell (HTML, CSS, JS, fonts, wallpaper images) for offline use, while bypassing cache for IC canister API calls
- Add PWA meta tags to `frontend/index.html` for iOS Safari support (`apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-mobile-web-app-title`, `mobile-web-app-capable`, and `apple-touch-icon` link for 180x180 icon)
- Make the app layout fully responsive for mobile viewports (320px–480px), ensuring widgets reflow without overflow or overlap and touch targets are at least 44x44px

**User-visible outcome:** Users on iOS and Android can add the Dynamic Wallpaper app to their home screen and use it in standalone full-screen mode, with the app loading correctly on small screens and working offline.
