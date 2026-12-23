# TurboTest Telegram Mini App

Edit the source here. Run `npm ci` and `npm run build` in this directory, then commit the generated JS and CSS in `assets/mini-v8`. New or replaced images need fresh filenames when cached copies could be stale.

The root loader selects this UI when Telegram provides initData. The server still verifies access. The classic site and its scripts are needed for web users and startup recovery. Existing quiz keys and marathon storage come from mini-v7. Keep the Worker, private content and access checks out of the static bundle.

From the repo root, run `python package_turbotest.py ../preview` and serve the generated site over HTTP. Check both the ordinary page and a Telegram launch. For local integration tests use mock Telegram and API responses. Never submit a real receipt for testing.

Pages publishes the checked-in assets via a manual run of pages.yml on main. To roll back a release, revert its commit on main and run that workflow again.

The Pages packager inlines the Mini App module, pinned Telegram SDK, styles and public config in index.html. Keep the startup markers in sync with startup_document(). Rebuild bridge.js after SDK changes, check TWA-LICENSE.txt, and test a cold start with telegram.org blocked. The SDK still passes the original initData to the server.

The packager emits start-sw.js next to index.html. Only the public launch document, home images and fonts are eligible for Cache Storage. Pages refreshes the worker version when the document, worker or these files change. Test an installed relaunch, blocked service workers and an upgrade. Append fresh=1 to the query string to bypass the cached document. To roll back the cache feature, publish a cleanup worker under the same filename that deletes only this app's startup caches and unregisters itself.
