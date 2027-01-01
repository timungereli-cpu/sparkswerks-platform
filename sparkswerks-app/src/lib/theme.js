import { useSyncExternalStore } from 'react';

// Light or dark. Follows the device until someone picks one with the header
// button; the choice is remembered on this device.
const KEY = 'sparkswerks.theme';
const system = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

const saved = () => {
  try { const v = window.localStorage.getItem(KEY); return v === 'dark' || v === 'light' ? v : null; } catch (err) { return null; }
};
let current = 'light';
let picked = null; // used when the browser will not store the choice
const listeners = new Set();
const apply = () => {
  current = picked || saved() || (system && system.matches ? 'dark' : 'light');
  document.documentElement.classList.toggle('dark', current === 'dark');
  listeners.forEach((fn) => fn());
};

if (typeof document !== 'undefined') {
  apply();
  if (system) system.addEventListener('change', apply);
}

export const toggleTheme = () => {
  picked = current === 'dark' ? 'light' : 'dark';
  try { window.localStorage.setItem(KEY, picked); } catch (err) { /* storage off: lasts until reload */ }
  apply();
};
export const useTheme = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn); }, () => current);
