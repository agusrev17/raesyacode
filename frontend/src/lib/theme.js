const KEY = 'raesya-theme';

export const getTheme = () => localStorage.getItem(KEY) || 'system';

export function applyTheme(t) {
  const dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
}

export function setTheme(t) {
  localStorage.setItem(KEY, t);
  applyTheme(t);
  window.dispatchEvent(new Event('themechange'));
}
