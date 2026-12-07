# 0019: Installable app without the stores

## Context

Players who like the channel come back by remembering the address or finding the link again. A home screen icon would make returning easier. Publishing in the stores costs more than it gives right now: Google Play asks new personal accounts for a closed test with 12 testers for 14 days, the App Store charges a yearly fee and often rejects apps that only wrap a website, and every store release would slow down the deploys that today go live on merge. Most visitors also arrive through the LinkedIn and Instagram in-app browsers, which cannot install anything.

## Decision

- The site is a Progressive Web App. Each language has its own manifest (`/manifest.webmanifest` and `/en/manifest.webmanifest`, from `app/[lang]/manifest.webmanifest/route.ts`) with the channel colours, the existing logo as icons (plus a maskable version on the channel background) and `display: standalone`. iOS gets the `apple-mobile-web-app` tags with a black status bar, so the top bar never sits under the clock.
- A small service worker (`public/sw.js`) only answers page loads that fail: it shows a "Sem sinal" screen (`public/offline/offline.html`, in the page's language) that reloads on its own when the connection returns. It caches nothing else, so a deploy is never hidden behind stale files. It registers in production only.
- Installing is offered, never pushed. Chrome's automatic install banner is held back. The phone menu has an "Instalar o app" entry, and a returning player (a device that already played, back on another day) sees one invite card, once, outside the game pages. On the room page it sits above the Janela/TV/Fliperama bar.
- The button uses the browser's own install prompt when Chrome offers one. Otherwise it opens a short guide, one action per step, picked by phone and browser: Safari (page menu → Share → Add to Home Screen) and Chrome (Share in the address bar) on iPhone, Chrome (⋮ → Install app) and Samsung Internet (≡ → Add page to → Home screen) on Android, a generic menu path for other browsers, or, inside another app's browser, how to open the page in the phone's browser first. On Android that is an "Abrir no Chrome" link that reopens the page in Chrome with `?install=1`, which opens the guide again there.
- The invite flag (`canal404:install-invite:v1`) is device-only and never goes into the cloud copy.

## Consequences

- On iPhone the installed app keeps its own storage, apart from the browser, so it starts without the progress played there (confirmed on an iPhone on 2026-12-07). The guide says so and points to the recovery code ([0015](0015-recovery-code-and-cloud-copy.md)); players without a scoreboard card start over in the app.
- There are no push notifications yet. They would need a subscription store and a sender, and can come later on top of the same service worker.
- The manifest is also what a Trusted Web Activity needs, so a Google Play listing can still be built from it later without changing the site.
