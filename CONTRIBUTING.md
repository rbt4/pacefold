# Working on Pacefold

## Ideas to keep

- The clock is the centre. Notes are up, the day log is left, Now is right, settings are down, and every move comes back to the clock.
- Reminders are quiet and are resolved by doing the thing, not by dismissing a pop-up.
- Weather is something you look into, not a dashboard.
- The clock, start page and weather sheet never show a place name. Moment names are hidden unless you ask for them.
- Changing screens is always deliberate. Hovering near an edge never does it.

## The code

- `src/modules/` holds the app, one file per feature. `src/app/core.mjs` holds settings, time and sun calculations.
- `src/modules/simple.mjs` with `src/app/simple.html` and `simple.css` is the simple clock. Keep it to the time and one next thing. `src/app/mode.js` opens it for people who chose it.
- `src/app/pacefold.css` is the full clock's only stylesheet. Edit the relevant section; do not add a layer on top.
- `src/bridge/morphe-edge/` is an optional browser extension for YouTube Music.
- The content security policy is in `src/app/index.html` **and** `scripts/build.mjs`. Change both when adding a service.

## Never lose someone's data

These names are old on purpose. Renaming one would lose people's notes or settings:

- `pacefold.mode` and `pacefold.simple.timer.v1` (simple clock) in local storage
- `pacefoldPrefsV15`, `pacefold.notebook.entries.v2`, `pacefold.dayflow.v1` in local storage
- `pacefold-v26` (reminders) and `pacefold-v25` (backup file handle) in IndexedDB

When a default changes, settings people already saved must keep working. `tests/core.mjs` checks this.

## Tests

`npm run verify` runs the quick ones. The browser tests need Playwright with Chromium:

```bash
NODE_PATH=/path/to/node_modules node tests/startup-browser.cjs _site
NODE_PATH=/path/to/node_modules node tests/simple-browser.cjs _site
NODE_PATH=/path/to/node_modules node tests/app-browser.cjs _site /tmp/pacefold-audit
```

## Releasing

1. Raise the version in `package.json`, `src/app/core.mjs`, `src/modules/release-meta.js`, `src/service-worker.js`, the HTML pages and the tests.
2. Add a short entry to `CHANGELOG.md`.
3. Merge to `main`. GitHub Actions builds, tests and publishes the site, and rebuilds it daily for a new photo.
