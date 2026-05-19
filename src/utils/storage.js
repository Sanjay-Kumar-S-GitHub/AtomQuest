// ============================================================
// Storage helpers — CRUD with LocalStorage
// ============================================================

const PREFIX = 'aq_';

export function getAll(key) {
  const raw = localStorage.getItem(`${PREFIX}${key}`);
  return raw ? JSON.parse(raw) : [];
}

export function getById(key, id) {
  const all = getAll(key);
  return all.find(item => item.id === id) || null;
}

export function save(key, items) {
  localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(items));
}

export function addItem(key, item) {
  const all = getAll(key);
  all.push(item);
  save(key, all);
  return all;
}

export function updateItem(key, id, updates) {
  const all = getAll(key);
  const idx = all.findIndex(item => item.id === id);
  if (idx !== -1) {
    all[idx] = { ...all[idx], ...updates };
    save(key, all);
  }
  return all;
}

export function updateWhere(key, predicate, updates) {
  const all = getAll(key);
  all.forEach((item, idx) => {
    if (predicate(item)) {
      all[idx] = { ...all[idx], ...updates };
    }
  });
  save(key, all);
  return all;
}

export function removeItem(key, id) {
  const all = getAll(key).filter(item => item.id !== id);
  save(key, all);
  return all;
}

export function getWhere(key, predicate) {
  return getAll(key).filter(predicate);
}
