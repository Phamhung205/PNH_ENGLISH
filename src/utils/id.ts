let counter = 0;

/** Client-side id generator used for optimistic creates before backend assigns ids. */
export function uid(prefix: string): string {
  counter += 1;
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36).slice(-3)}${counter.toString(36)}`;
}
