// Paper mode and chalkboard mode.
//
// The current mode is stored in two places:
//   <html data-mode="...">  styles.css reads this to pick the colors
//   localStorage            remembers the choice between pages and visits
//
// This file loads in <head> without "defer", so the right colors are in place
// before the page first appears.

const MODE_KEY = 'mode';
const root = document.documentElement;

function loadMode() {
  try {
    return localStorage.getItem(MODE_KEY);
  } catch {
    return null; // storage is blocked in some private windows
  }
}

function saveMode(mode) {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    // Without storage, the choice lasts until the visitor leaves the page.
  }
}

// Use the saved mode. On a first visit, match the visitor's system setting.
function applyMode() {
  const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.mode = loadMode() ?? (prefersDark ? 'chalkboard' : 'paper');
}

// <theme-switcher> creates its own button, so visitors without JavaScript
// don't see a button that does nothing.
class ThemeSwitcher extends HTMLElement {
  connectedCallback() {
    if (this.button) return;

    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.addEventListener('click', () => this.switchMode());
    this.append(this.button);
    this.updateLabel();
  }

  switchMode() {
    root.dataset.mode = root.dataset.mode === 'chalkboard' ? 'paper' : 'chalkboard';
    saveMode(root.dataset.mode);
    this.updateLabel();
  }

  // The label names the mode you would switch to.
  updateLabel() {
    this.button.textContent = root.dataset.mode === 'chalkboard' ? 'Paper mode' : 'Chalkboard mode';
  }
}

function refresh() {
  applyMode();
  document.querySelector('theme-switcher')?.updateLabel();
}

applyMode();
customElements.define('theme-switcher', ThemeSwitcher);

// Catch up if the mode changed on another page (Back button) or in another tab.
addEventListener('pageshow', (event) => {
  if (event.persisted) refresh();
});
addEventListener('storage', refresh);

// The "Print or save as PDF" button on the resume page.
document.addEventListener('DOMContentLoaded', () => {
  document.querySelector('[data-print]')?.addEventListener('click', () => print());
});
