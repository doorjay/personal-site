// Runs in <head> without defer so the saved mode applies before the first paint.
const MODE_KEY = 'mode';
const root = document.documentElement;

function savedMode() {
  try { return localStorage.getItem(MODE_KEY); } catch { return null; }
}

function applyMode() {
  const systemDark = matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.mode = savedMode() ?? (systemDark ? 'chalkboard' : 'paper');
}

applyMode();

// <theme-switcher> adds its own button, so nothing dead shows when JavaScript is off.
customElements.define('theme-switcher', class extends HTMLElement {
  connectedCallback() {
    if (this.button) return;
    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.addEventListener('click', () => {
      root.dataset.mode = root.dataset.mode === 'chalkboard' ? 'paper' : 'chalkboard';
      try { localStorage.setItem(MODE_KEY, root.dataset.mode); } catch { /* lasts for this page only */ }
      this.update();
    });
    this.append(this.button);
    this.update();
  }

  // The label names the mode a click will switch to.
  update() {
    this.button.textContent = root.dataset.mode === 'chalkboard' ? 'Paper mode' : 'Chalkboard mode';
  }
});

function refresh() {
  applyMode();
  document.querySelector('theme-switcher')?.update();
}

// Pages restored by the Back button, or open in another tab, pick up a change too.
addEventListener('pageshow', (event) => { if (event.persisted) refresh(); });
addEventListener('storage', (event) => { if (event.key === MODE_KEY) refresh(); });

document.addEventListener('DOMContentLoaded', () => {
  document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
});
