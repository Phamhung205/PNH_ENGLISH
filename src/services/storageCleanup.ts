/**
 * Controlled one-time cleanup of legacy mock/demo data persisted in the
 * browser by earlier frontend-only builds.
 *
 * Rules:
 * - Only keys under the known mock prefixes are removed.
 * - User preferences (theme, sidebar) and the auth session are preserved.
 * - Runs at most once per browser via the `RESET_FLAG_KEY` marker so it does
 *   NOT re-run on every page load.
 */

const RESET_FLAG_KEY = 'english_hub_storage_reset_v1';

/** localStorage prefixes that exclusively held mock/seed data. */
const MOCK_KEY_PREFIXES = [
  'english_hub_db_v1_', // createRepository collections (books, questions, users...)
  'english_hub_mock_dashboard_v1_', // legacy dashboard mock snapshots
  'english_hub_mock_', // any other legacy mock namespace
];

/** Keys that must NEVER be touched (user preferences / real session). */
const PRESERVED_KEYS = new Set([
  'english_hub_theme',
  'english_hub_sidebar_collapsed',
  'english_hub_auth_session',
  RESET_FLAG_KEY,
]);

function isMockKey(key: string): boolean {
  if (PRESERVED_KEYS.has(key)) return false;
  return MOCK_KEY_PREFIXES.some((prefix) => key.startsWith(prefix));
}

/**
 * Removes every legacy mock-data key. Idempotent and safe to call on startup.
 * Returns the list of removed keys (for diagnostics/tests).
 */
export function resetLegacyMockStorage(): string[] {
  if (typeof window === 'undefined') return [];
  if (window.localStorage.getItem(RESET_FLAG_KEY) === 'done') return [];

  const removed: string[] = [];
  const keys: string[] = [];
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (key && isMockKey(key)) keys.push(key);
  }
  keys.forEach((key) => {
    window.localStorage.removeItem(key);
    removed.push(key);
  });

  // Legacy demo role/class selection keys are mock-era state; drop them too
  // unless they are explicitly preserved above.
  const legacyDemoKeys = ['english_hub_demo_role'];
  legacyDemoKeys.forEach((key) => {
    if (window.localStorage.getItem(key) !== null) {
      window.localStorage.removeItem(key);
      removed.push(key);
    }
  });

  window.localStorage.setItem(RESET_FLAG_KEY, 'done');
  return removed;
}
