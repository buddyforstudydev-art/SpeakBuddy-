import type { LearnerProfileState } from '@/application/learnerProfile';

export type LearnerRouteAccessDestination =
  | '/welcome'
  | '/privacy'
  | '/onboarding'
  | '/diagnostic'
  | '/(tabs)/learn';

export type LearnerRouteAccessDecision =
  | { kind: 'allow' }
  | { kind: 'redirect'; destination: LearnerRouteAccessDestination };

const publicPaths = new Set(['/', '/welcome', '/privacy']);
const learnerTabs: Record<string, string> = {
  '/learn': '/(tabs)/learn',
  '/practice': '/(tabs)/practice',
  '/words': '/(tabs)/words',
  '/progress': '/(tabs)/progress',
  '/me': '/(tabs)/me',
};

const staticReturnPaths = new Set([
  '/(tabs)/learn',
  '/(tabs)/practice',
  '/(tabs)/words',
  '/(tabs)/progress',
  '/(tabs)/me',
  '/path',
  '/plan',
  '/weekly-review',
  '/language',
  '/practice/free-talk',
  '/practice/role-play',
  '/practice/session',
  '/practice/summary',
  '/practice/grammar',
  '/practice/listening',
  '/practice/pronunciation',
  '/practice/debate',
  '/practice/group-discussion',
  '/words/review',
  '/profile',
  '/profile/edit',
  '/settings',
  '/settings/learning',
  '/settings/audio',
  '/settings/accessibility',
  '/settings/privacy',
  '/settings/storage',
  '/settings/about',
  '/packs',
  '/reminders',
]);

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Returns a same-app learner destination that can safely be resumed after
 * first-launch setup. Setup, privacy and developer routes are never return targets.
 */
export function normalizeLearnerReturnPath(
  value: string | string[] | undefined,
): string | null {
  const candidate = firstValue(value);
  if (
    !candidate ||
    candidate.length > 256 ||
    !candidate.startsWith('/') ||
    candidate.startsWith('//') ||
    candidate.includes('\\') ||
    candidate.includes('?') ||
    candidate.includes('#') ||
    candidate.includes('%')
  ) {
    return null;
  }

  const alias = learnerTabs[candidate];
  if (alias) return alias;
  if (staticReturnPaths.has(candidate)) return candidate;

  const lesson = candidate.match(/^\/lesson\/([A-Za-z0-9_-]{1,100})$/);
  if (lesson) return `/lesson/${lesson[1]}`;

  const lessonPlayer = candidate.match(/^\/lesson\/player\/([A-Za-z0-9_-]{1,100})$/);
  if (lessonPlayer) return `/lesson/player/${lessonPlayer[1]}`;

  const lessonSummary = candidate.match(/^\/lesson\/summary\/([A-Za-z0-9_-]{1,100})$/);
  if (lessonSummary) return `/lesson/summary/${lessonSummary[1]}`;

  const languageWorld = candidate.match(/^\/language\/([A-Za-z0-9_-]{1,100})$/);
  if (languageWorld) return `/language/${languageWorld[1]}`;

  const languageMission = candidate.match(
    /^\/language\/mission\/([A-Za-z0-9_-]{1,100})(?:\/(words|grammar|phrases|practice|speak|retrieval))?$/,
  );
  if (languageMission) return candidate;

  const word = candidate.match(/^\/word\/([A-Za-z0-9_-]{1,100})$/);
  if (word) return `/word/${word[1]}`;

  const skill = candidate.match(/^\/progress\/skill\/([A-Za-z0-9_-]{1,100})$/);
  if (skill) return `/progress/skill/${skill[1]}`;

  const groupedTab = candidate.match(/^\/\(tabs\)\/(learn|practice|words|progress|me)$/);
  if (groupedTab) return candidate;

  return null;
}

export function requiresLearnerProfile(pathname: string): boolean {
  return !publicPaths.has(pathname);
}

export function resolveLearnerRouteAccess(
  profile: Pick<LearnerProfileState, 'onboardingCompleted' | 'diagnosticStatus'> | null,
  pathname: string,
  privacyNoticeSeen = false,
  sessionActive = true,
  developmentPreview = false,
): LearnerRouteAccessDecision {
  if (publicPaths.has(pathname)) return { kind: 'allow' };
  if (
    developmentPreview &&
    profile &&
    sessionActive &&
    (pathname === '/onboarding' || pathname === '/diagnostic')
  ) {
    return { kind: 'allow' };
  }
  if (profile && !sessionActive) return { kind: 'redirect', destination: '/welcome' };

  if (pathname === '/onboarding') {
    if (profile?.onboardingCompleted) {
      return {
        kind: 'redirect',
        destination: profile.diagnosticStatus === 'not_started' ? '/diagnostic' : '/(tabs)/learn',
      };
    }
    if (!profile && !privacyNoticeSeen) {
      return { kind: 'redirect', destination: '/privacy' };
    }
    return { kind: 'allow' };
  }

  if (pathname === '/diagnostic') {
    if (!profile) return { kind: 'redirect', destination: '/welcome' };
    if (!profile.onboardingCompleted) return { kind: 'redirect', destination: '/onboarding' };
    if (profile.diagnosticStatus === 'deferred') {
      return { kind: 'redirect', destination: '/(tabs)/learn' };
    }
    return { kind: 'allow' };
  }

  if (!profile) return { kind: 'redirect', destination: '/welcome' };
  if (!profile.onboardingCompleted) return { kind: 'redirect', destination: '/onboarding' };
  if (profile.diagnosticStatus === 'not_started') {
    return { kind: 'redirect', destination: '/diagnostic' };
  }

  return { kind: 'allow' };
}
