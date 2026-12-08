// ==UserScript==
// @name         Reddit : Auto-Clear Search History
// @description  Automatically deletes your Reddit search history from your account and the local cache, and blocks Reddit from saving it locally again.
// @version      1.0
// @author       decipherd
// @license      MIT; https://opensource.org/licenses/MIT
// @namespace    https://github.com/decipherd
// @homepageURL  https://github.com/decipherd/userscripts
// @supportURL   https://github.com/decipherd/userscripts/issues
// @downloadURL  https://raw.githubusercontent.com/decipherd/userscripts/main/scripts/reddit-auto-clear-search-history.user.js
// @updateURL    https://raw.githubusercontent.com/decipherd/userscripts/main/scripts/reddit-auto-clear-search-history.user.js
// @match        https://www.reddit.com/*
// @match        https://m.reddit.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  const ENDPOINT = 'https://www.reddit.com/svc/shreddit/graphql';
  const isSearchKey = (key) => /recent-?search/i.test(String(key));

  // remove any cached searches before reddit reads them
  function clearLocalCache() {
    for (const store of [localStorage, sessionStorage]) {
      for (const key of Object.keys(store)) {
        if (isSearchKey(key)) store.removeItem(key);
      }
    }
  }
  clearLocalCache();

  // block reddit from writing the cache again
  const origSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (key, value) {
    if (isSearchKey(key)) return;
    return origSetItem.call(this, key, value);
  };

  // clear the server-side history
  const getCookie = (name) =>
    document.cookie.split('; ').find(c => c.startsWith(name + '='))?.split('=')[1];

  async function clearServerHistory() {
    const csrf = getCookie('csrf_token');
    if (!csrf) {
      console.warn('[clear-searches] no csrf_token cookie found');
      return;
    }
    try {
      const r = await fetch(ENDPOINT, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          operation: 'DeleteSearchHistory',
          variables: { input: {} },
          csrf_token: csrf,
        }),
      });
      console.log('[clear-searches]', r.status, await r.text());
    } catch (e) {
      console.warn('[clear-searches] failed', e);
    }
  }

  clearServerHistory();
  setTimeout(clearServerHistory, 5000); // catch searches recorded just after load
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') clearServerHistory();
  });
  setInterval(clearServerHistory, 5 * 60 * 1000);
})();
