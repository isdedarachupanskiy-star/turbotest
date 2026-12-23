// Serve the pinned SDK in the first response. Keep an existing native SDK intact.
if (window.ttMiniLaunch && !window.Telegram?.WebApp?.initData) {
  require('@twa-dev/sdk');
}
