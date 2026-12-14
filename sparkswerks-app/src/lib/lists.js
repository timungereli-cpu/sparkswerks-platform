// Editable option lists ("menus").
//
// The Settings screen (src/addons/suite.js) owns the lists: it stores them in
// the browser and lets the user add, rename and remove entries. appList() hands
// back the live array for a key, so anything that reads it sees edits after the
// next render. Outside a browser (tests) it just returns the defaults.

export const appList = (key, defaults) =>
  typeof window !== 'undefined' && typeof window.__sswList === 'function' ? window.__sswList(key, defaults) : defaults;

// Options for a <select>: the list, plus the current value if it has since been
// removed from the list, so an old record still shows what it was saved with.
export const optionsWith = (list, current) =>
  current !== undefined && current !== null && current !== '' && !list.includes(current) ? [current, ...list] : list;
