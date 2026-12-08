// ==UserScript==
// @name         Reddit : Auto-Clear Recently Viewed Posts
// @description  Automatically clears Reddit's "Recent Posts" history on load, on tab focus, and every 5 minutes.
// @version      1.0
// @author       decipherd
// @license      MIT; https://opensource.org/licenses/MIT
// @namespace    https://github.com/decipherd
// @homepageURL  https://github.com/decipherd/userscripts
// @supportURL   https://github.com/decipherd/userscripts/issues
// @downloadURL  https://raw.githubusercontent.com/decipherd/userscripts/main/scripts/reddit-auto-clear-recent-posts.user.js
// @updateURL    https://raw.githubusercontent.com/decipherd/userscripts/main/scripts/reddit-auto-clear-recent-posts.user.js
// @match        https://www.reddit.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  const URL = '/svc/shreddit/partial/ncpwcu/clear-recent-posts';

  async function clearServer() {
    try {
      const r = await fetch(URL, {
        credentials: 'include',
        headers: { 'Accept': 'text/vnd.reddit.partial+html, text/html;q=0.9' },
      });
      if (!r.ok) console.warn('[clear-posts] failed:', r.status, '- endpoint may have changed');
    } catch (e) {
      console.warn('[clear-posts] failed', e);
    }
  }

  function start() {
    clearServer();
    setTimeout(clearServer, 5000);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') clearServer();
  });
  setInterval(clearServer, 5 * 60 * 1000);
})();
