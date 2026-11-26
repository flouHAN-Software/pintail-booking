// After in-app navigation on the web, keyboard and screen reader focus moves to the new screen's
// heading. Screens load as separate chunks, so the screen itself takes the focus when it mounts.

const state = { path: null as string | null, pending: false };

// Called by the shell on every render with the current path.
export function noteRoute(path: string) {
  if (state.path !== null && state.path !== path) state.pending = true;
  state.path = path;
}

export function takePendingFocus() {
  const p = state.pending;
  state.pending = false;
  return p;
}

export function focusHeadingIn(node: unknown) {
  const root = node as HTMLElement | null;
  if (!root || typeof root.querySelector !== 'function') return false;
  const h = root.querySelector('[role="heading"][aria-level="1"]') as HTMLElement | null;
  const target = h ?? root;
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  return true;
}
