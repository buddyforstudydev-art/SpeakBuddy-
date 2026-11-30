const TRANSITIONS = Object.freeze({
  planned: new Set(['downloading', 'failed', 'removing']),
  downloading: new Set(['downloaded-unverified', 'failed', 'removing']),
  'downloaded-unverified': new Set(['verified', 'failed', 'removing']),
  verified: new Set(['failed', 'removing']),
  failed: new Set(['planned', 'removing']),
  removing: new Set(['failed']),
});

export const ASSET_INSTALL_STATES = Object.freeze(Object.keys(TRANSITIONS));

export function canTransitionAssetInstallState(fromState, toState) {
  const allowed = TRANSITIONS[fromState];
  return Boolean(allowed && allowed.has(toState));
}

export function assertAssetInstallTransition(fromState, toState) {
  if (!canTransitionAssetInstallState(fromState, toState)) {
    throw new Error(
      'Invalid model asset state transition: ' + String(fromState) +
      ' -> ' + String(toState),
    );
  }
}
