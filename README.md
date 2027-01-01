<img src="site/icons/icon-192.png" width="72" alt="" />

# hanish-tolana.github.io

The home page of seven small, free apps that keep your files on your own device: **<https://hanish-tolana.github.io/>**

<!-- apps -->
| App | What it is for | |
| --- | --- | --- |
| **Photonym** | EXIF Remover & Image Resizer | [Open](https://hanish-tolana.github.io/photo-metadata-remover/) · [GitHub](https://github.com/hanish-tolana/photo-metadata-remover) |
| **Cadentia** | Subscription Tracker & Renewal Reminder | [Open](https://hanish-tolana.github.io/subscription-tracker/) · [GitHub](https://github.com/hanish-tolana/subscription-tracker) |
| **Heliogram** | Offline QR File Transfer & QR Code Generator | [Open](https://hanish-tolana.github.io/qr-file-transfer/) · [GitHub](https://github.com/hanish-tolana/qr-file-transfer) |
| **Drawgate** | USB Port Blocker & Data Leak Prevention | [Open](https://hanish-tolana.github.io/usb-port-blocker/) · [GitHub](https://github.com/hanish-tolana/usb-port-blocker) |
| **Covenara** | GRC Compliance Tracker | [Open](https://hanish-tolana.github.io/grc-compliance-tracker/) · [GitHub](https://github.com/hanish-tolana/grc-compliance-tracker) |
| **Hushpoint** | .env Checker & Secret Scanner | [Open](https://hanish-tolana.github.io/env-secret-scanner/) · [GitHub](https://github.com/hanish-tolana/env-secret-scanner) |
| **Vowfolio** | Wedding Album Maker & Photo Book Designer | [Open](https://hanish-tolana.github.io/wedding-album-maker/) · [GitHub](https://github.com/hanish-tolana/wedding-album-maker) |
<!-- /apps -->

**Montelume**, a free video editor and batch converter for Windows and Mac. Its code is not public. [Film and downloads](https://hanish-tolana.github.io/#montelume)

## What the page does

- **Finds the right app by the job.** Type "photo location", "Wi-Fi code" or "passport" and the list narrows to the app and the exact screen that does it. Press `/` to start typing. The search runs in the page; nothing you type is sent anywhere.
- **Shows each app** with a real picture, a short narrated film, downloads for Windows and Mac, and guides.
- **Keeps old links working.** The apps had other names before version 2.0.0. Their old addresses lead to the new ones.
- **Loads nothing from other sites**: no trackers, no analytics, no cookies, no fonts from elsewhere. A strict security policy enforces it.

## What is in here

| Path | What |
| --- | --- |
| `site/` | The published site: plain HTML, CSS and JavaScript, no build step |
| `site/finder.js` | How typed words are matched to jobs |
| `test/` | Tests of the finder with things people really type |
| `scripts/check.mjs` | Checks links, search data, old addresses, security policy and privacy; `--live` asks the published site |

## Run it

Any web server that serves `site/` works, for example:

```bash
npx serve site
```

Films and links to the apps lead to the published sites, so they need the real address.

```bash
npm test
```

```bash
npm run check
```

## Ideas and mistakes

Something the apps should do, or a link that leads nowhere? [Open an issue](https://github.com/hanish-tolana/hanish-tolana.github.io/issues/new).

## License

All rights reserved, see [LICENSE](LICENSE). The apps are free to use. The typeface is [Inter](https://rsms.me/inter/), under the SIL Open Font License.

Montelume: its film, pictures, name, logo and app are © 2027 Hanish Tolana, all rights reserved. The sample footage and music in the film belong to the people named on the page.

Mumbai Unlocked: its pictures, name and icon are all rights reserved. Map data © OpenStreetMap contributors.
