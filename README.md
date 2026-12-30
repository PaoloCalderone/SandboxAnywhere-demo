# SandboxAnywhere

Private sandboxes for AI agents, on every computer you own.

**[Website and downloads](https://sandboxanywhere.paolinosound.com)** · [All releases](https://github.com/PaoloCalderone/SandboxAnywhere-demo/releases) · [Interface demo](https://sandboxanywhere.paolinosound.com/demo/)

This repository holds the public website, a compiled interface demo and the app releases. The source of the app is private.

| Folder | Contents |
| --- | --- |
| `/` | Website. `styles.css`, `app.js` and the fonts are shared with home.paolinosound.com; `site.css` and `site.js` belong to this page |
| `demo/` | Compiled demo. It runs only in the browser; do not enter credentials |
| Releases | Packages under permanent names, so `/releases/latest/download/NAME` always gives the newest. `update.json` is the signed description the app uses to update itself |

Cloudflare publishes the site on every push to `main`.

The app is a preview. It is not signed by Apple or Microsoft, so both systems ask for confirmation the first time.
