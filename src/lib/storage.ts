type StorageKey = string;

const isBrowser = typeof window !== "undefined";

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function getLocalStorage<T>(key: StorageKey, fallback: T): T {
  if (!isBrowser) return fallback;
  const raw = localStorage.getItem(key);
  return safeParse(raw, fallback);
}

export function setLocalStorage<T>(key: StorageKey, value: T): void {
  if (!isBrowser) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function removeLocalStorage(key: StorageKey): void {
  if (!isBrowser) return;
  localStorage.removeItem(key);
}

export function clearAllLocalStorage(): void {
  if (!isBrowser) return;
  const keys = Object.keys(localStorage);
  for (const key of keys) {
    if (key.startsWith("dh:")) {
      localStorage.removeItem(key);
    }
  }
}

export function subscribeToStorage(
  key: StorageKey,
  callback: (value: unknown) => void,
): () => void {
  if (!isBrowser) return () => {};
  const handler = (e: StorageEvent) => {
    if (e.key === key) {
      callback(safeParse(e.newValue, null));
    }
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}