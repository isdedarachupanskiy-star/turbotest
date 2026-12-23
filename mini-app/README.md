# TurboTest Telegram Mini App

Edit the source here. Run `npm ci` and `npm run build` in this directory, then commit the generated JS and CSS in `assets/mini-v8`. Keep the asset version in `index.html` current. New or replaced images need fresh filenames when cached copies could be stale.

The root loader selects this UI when Telegram provides initData. The server still verifies access. The classic site and its scripts are needed for web users and startup recovery. Existing quiz keys and marathon storage come from mini-v7. Keep the Worker, private content and access checks out of the static bundle.

From the repo root, run `python package_turbotest.py ../preview` and serve the generated site over HTTP. Check both the ordinary page and a Telegram launch. For local integration tests use mock Telegram and API responses. Never submit a real receipt for testing.

Pages publishes the checked-in assets via a manual run of pages.yml on main. To roll back a release, revert its commit on main and run that workflow again.
