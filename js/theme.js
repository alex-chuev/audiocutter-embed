/*
 * Theme switching, mirroring the audiocutter.online app (next-themes):
 * localStorage 'theme' holds 'light' | 'dark' | 'system' (default 'system'),
 * and the resolved theme is a `dark` class on <html>. Loaded synchronously
 * in <head> so the right theme paints first.
 */
(() => {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const getTheme = () => localStorage.getItem('theme') || 'system';

  function apply() {
    const theme = getTheme();
    const dark = theme === 'dark' || (theme === 'system' && media.matches);
    document.documentElement.classList.toggle('dark', dark);
  }

  apply();
  media.addEventListener('change', apply);

  // Minimal stand-in for the app's theme switcher: a button cycling
  // system → light → dark.
  const ORDER = ['system', 'light', 'dark'];
  const LABELS = { system: 'System', light: 'Light', dark: 'Dark' };

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'themeToggle';
    const render = () => { button.textContent = `Theme: ${LABELS[getTheme()]}`; };
    button.addEventListener('click', () => {
      const next = ORDER[(ORDER.indexOf(getTheme()) + 1) % ORDER.length];
      localStorage.setItem('theme', next);
      apply();
      render();
    });
    render();
    document.body.append(button);
  });
})();
