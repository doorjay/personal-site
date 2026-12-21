// Runs in <head> without defer so the saved theme applies before the first paint.
const THEME_KEY = 'theme';
const root = document.documentElement;

function readTheme() {
  try { return localStorage.getItem(THEME_KEY); } catch { return null; }
}

function applyTheme(theme) {
  if (theme === 'chalkboard') root.dataset.theme = 'chalkboard';
  else delete root.dataset.theme;
}

applyTheme(readTheme() ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'chalkboard' : 'paper'));

// <theme-switcher> adds its own button, so nothing dead shows when JavaScript is off.
customElements.define('theme-switcher', class extends HTMLElement {
  connectedCallback() {
    if (this.button) return;
    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.textContent = 'Chalkboard mode';
    this.button.addEventListener('click', () => {
      const theme = root.dataset.theme === 'chalkboard' ? 'paper' : 'chalkboard';
      applyTheme(theme);
      try { localStorage.setItem(THEME_KEY, theme); } catch { /* the choice lasts for this page only */ }
      this.update();
    });
    this.append(this.button);
    this.update();
  }

  update() {
    this.button.setAttribute('aria-pressed', String(root.dataset.theme === 'chalkboard'));
  }
});

document.addEventListener('DOMContentLoaded', () => {
  document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
});
