/* ============================================================
   Core namespace — data, storage, small helpers
   ============================================================ */

window.RD = (() => {
  'use strict';

  const BANK = window.QUESTION_BANK || { categories: [], questions: [] };
  const CATS = Object.fromEntries((BANK.categories || []).map(c => [c.id, c]));
  const BY_ID = new Map((BANK.questions || []).map(q => [q.id, q]));
  const TOTAL = (BANK.questions || []).length;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const pad2 = n => String(n).padStart(2, '0');

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function debounce(fn, delay) {
    let timer = 0;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  }

  function storageGet(key) {
    try { return window.localStorage.getItem(key); } catch (error) { return null; }
  }

  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); return true; } catch (error) { return false; }
  }

  let toastTimer = 0;
  function toast(message, duration = 2800) {
    const node = $('#toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => node.classList.remove('is-visible'), duration);
  }

  function announce(message) {
    const live = $('#live');
    if (!live) return;
    live.textContent = '';
    window.setTimeout(() => { live.textContent = message; }, 30);
  }

  function setIcon(node, name) {
    if (!node) return;
    node.setAttribute('href', '#i-' + name);
  }

  return {
    BANK,
    CATS,
    BY_ID,
    TOTAL,
    reduceMotion,
    $,
    $$,
    wait,
    clamp,
    pad2,
    shuffle,
    debounce,
    storageGet,
    storageSet,
    toast,
    announce,
    setIcon
  };
})();
