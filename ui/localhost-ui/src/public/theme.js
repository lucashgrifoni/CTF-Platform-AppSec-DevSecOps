/**
 * Theme switching for the localhost UI.
 *
 * Three states, not two: "system" (no attribute, follows the OS), "light", and
 * "dark". A two-state toggle cannot express "follow my OS", which matters
 * because the stylesheet's prefers-color-scheme block is what most users will
 * actually get. Cycling through all three keeps that reachable.
 *
 * The pre-paint application lives inline in index.html - by the time this file
 * runs, the theme is already on the element.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'ctf-theme';
  var ORDER = ['system', 'light', 'dark'];
  var ICON = { system: '◐', light: '☀', dark: '☾' };
  var NEXT_LABEL = {
    system: 'Switch to light theme',
    light: 'Switch to dark theme',
    dark: 'Use system theme',
  };
  var CURRENT_LABEL = { system: 'System', light: 'Light', dark: 'Dark' };

  function read() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      return ORDER.indexOf(v) === -1 ? 'system' : v;
    } catch (e) {
      return 'system';
    }
  }

  function write(mode) {
    try {
      if (mode === 'system') localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, mode);
    } catch (e) {
      /* Storage unavailable - the choice still applies for this page view. */
    }
  }

  function apply(mode) {
    var root = document.documentElement;
    if (mode === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', mode);
  }

  function render(button, mode) {
    var icon = button.querySelector('.theme-toggle__icon');
    var label = button.querySelector('.theme-toggle__label');
    if (icon) icon.textContent = ICON[mode];
    if (label) label.textContent = CURRENT_LABEL[mode];
    // The accessible name describes what pressing it DOES, while the visible
    // label shows the current state. aria-label wins for assistive tech, so the
    // two never contradict each other.
    button.setAttribute('aria-label', NEXT_LABEL[mode]);
    button.setAttribute('title', NEXT_LABEL[mode]);
  }

  function init() {
    var button = document.getElementById('themeToggle');
    if (!button) return;

    var mode = read();
    apply(mode);
    render(button, mode);

    button.addEventListener('click', function () {
      mode = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];
      apply(mode);
      write(mode);
      render(button, mode);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
