// ==UserScript==
// @name         X : Auto-Clear Search History
// @description  Prevents X (Twitter) from saving your recent searches and clears any stored search history on load and when leaving the page.
// @version      1.0
// @author       decipherd
// @license      MIT; https://opensource.org/licenses/MIT
// @namespace    https://github.com/decipherd
// @homepageURL  https://github.com/decipherd/userscripts
// @supportURL   https://github.com/decipherd/userscripts/issues
// @downloadURL  https://raw.githubusercontent.com/decipherd/userscripts/main/scripts/x-auto-clear-search-history.user.js
// @updateURL    https://raw.githubusercontent.com/decipherd/userscripts/main/scripts/x-auto-clear-search-history.user.js
// @match        https://x.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  const isSearchKey = k => typeof k === 'string' && k.startsWith('search.recent_searches.');

  // block future writes
  const origSetItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    if (this === localStorage && isSearchKey(k)) return;
    return origSetItem.call(this, k, v);
  };

  // clear anything already stored
  const wipe = () => {
    try {
      Object.keys(localStorage).filter(isSearchKey).forEach(k => localStorage.removeItem(k));
    } catch (e) {}
  };
  wipe();
  window.addEventListener('pagehide', wipe);
})();
