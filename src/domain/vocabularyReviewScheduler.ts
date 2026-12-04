/**
 * Policy-injected vocabulary review scheduling core.
 * Production interval values are deliberately not defined here because
 * the product specification leaves the schedule open for approval.
 * A single review cannot mark an item retained or needs_relearning.
 */
export type VocabularyReviewState =
  | 'new'
  | 'learning'
  | 'review_due'
  | 'known_provisional'
  | 'retained'
  | 'needs_relearning';

export type VocabularyReviewOutcome =
  | 'confident_correct'
  | 'assisted_correct'
  | 'partially_correct'
  | 'incorrect'
  | 'not_assessable';

export type AssessableVocabularyReviewOutcome = Exclude<
  VocabularyReviewOutcome,
  'not_assessable'
>;

export type VocabularyReviewSnapshot = Readonly<{
  state: VocabularyReviewState;
  lastReviewedAt: string | null;
  nextReviewAt: string | null;
  reviewIntervalDays: number | null;
}>;

export type VocabularyReviewPolicyTransition = Readonly<{
  nextState: 'learning' | 'review_due' | 'known_provisional';
  intervalDays: number;
  reasonCode: string;
}>;

export type VocabularyReviewPolicy = Readonly<{
  version: string;
  transitions: Readonly<Record<
    AssessableVocabularyReviewOutcome,
    VocabularyReviewPolicyTransition
  >>;
}>;

export type ApplyVocabularyReviewPolicyInput = Readonly<{
  current: VocabularyReviewSnapshot;
  outcome: VocabularyReviewOutcome;
  reviewedAt: string;
  policy: VocabularyReviewPolicy;
}>;

export type VocabularyReviewPolicyResult =
  | Readonly<{
      applied: false;
      outcome: 'not_assessable';
      policyVersion: string;
      reasonCode: 'NOT_ASSESSABLE';
      snapshot: VocabularyReviewSnapshot;
    }>
  | Readonly<{
      applied: true;
      outcome: AssessableVocabularyReviewOutcome;
      policyVersion: string;
      reasonCode: string;
      snapshot: VocabularyReviewSnapshot;
    }>;

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;
const REVIEW_STATES: readonly VocabularyReviewState[] = [
  'new',
  'learning',
  'review_due',
  'known_provisional',
  'retained',
  'needs_relearning',
];
const POLICY_TARGET_STATES = new Set([
  'learning',
  'review_due',
  'known_provisional',
]);
const ISO_TIMESTAMP_WITH_TIME_ZONE =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|[+-]\d{2}:\d{2})$/;
const POLICY_VERSION_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const REASON_CODE_PATTERN = /^[A-Z][A-Z0-9_]{1,63}$/;

function isValidIsoTimestamp(value: string): boolean {
  const match = ISO_TIMESTAMP_WITH_TIME_ZONE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);
  const offset = match[8];
  if (month < 1 || month > 12 || hour > 23 || minute > 59 || second > 59) return false;
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day < 1 || day > daysInMonth[month - 1]) return false;
  if (offset !== 'Z') {
    const offsetHours = Number(offset.slice(1, 3));
    const offsetMinutes = Number(offset.slice(4, 6));
    if (offsetHours > 14 || offsetMinutes > 59 || (offsetHours === 14 && offsetMinutes !== 0)) return false;
  }
  return Number.isFinite(Date.parse(value));
}

function validateSnapshot(snapshot: VocabularyReviewSnapshot): void {
  if (!REVIEW_STATES.includes(snapshot.state)) {
    throw new Error('The current vocabulary review state is not supported.');
  }

  if (snapshot.lastReviewedAt !== null && !isValidIsoTimestamp(snapshot.lastReviewedAt)) {
    throw new Error('The last-reviewed timestamp must be ISO 8601 with a time zone.');
  }

  if (snapshot.nextReviewAt !== null && !isValidIsoTimestamp(snapshot.nextReviewAt)) {
    throw new Error('The next-review timestamp must be ISO 8601 with a time zone.');
  }

  if (
    snapshot.reviewIntervalDays !== null &&
    (!Number.isSafeInteger(snapshot.reviewIntervalDays) || snapshot.reviewIntervalDays < 0)
  ) {
    throw new Error('The stored review interval must be a non-negative safe integer.');
  }
}

function validatePolicyVersion(version: string): void {
  if (!POLICY_VERSION_PATTERN.test(version)) {
    throw new Error('A non-empty, versioned vocabulary review policy is required.');
  }
}

function addUtcDays(timestamp: string, intervalDays: number): string {
  const nextDate = new Date(Date.parse(timestamp) + intervalDays * DAY_IN_MILLISECONDS);
  if (!Number.isFinite(nextDate.getTime())) {
    throw new Error('The configured review interval produces an invalid due date.');
  }
  return nextDate.toISOString();
}

/**
 * Applies one valid retrieval outcome using the caller-supplied policy.
 * No scores, mastery, proficiency or learner-visible progress are inferred.
 */
export function applyVocabularyReviewPolicy(
  input: ApplyVocabularyReviewPolicyInput,
): VocabularyReviewPolicyResult {
  validateSnapshot(input.current);
  validatePolicyVersion(input.policy.version);

  if (input.outcome === 'not_assessable') {
    return {
      applied: false,
      outcome: 'not_assessable',
      policyVersion: input.policy.version,
      reasonCode: 'NOT_ASSESSABLE',
      snapshot: { ...input.current },
    };
  }

  if (!isValidIsoTimestamp(input.reviewedAt)) {
    throw new Error('The review timestamp must be ISO 8601 with an explicit time zone.');
  }

  const transition = input.policy.transitions[input.outcome];
  if (!transition || !POLICY_TARGET_STATES.has(transition.nextState)) {
    throw new Error('The review policy contains an unsupported state transition.');
  }

  if (!Number.isSafeInteger(transition.intervalDays) || transition.intervalDays < 0) {
    throw new Error('The policy interval must be a non-negative safe integer.');
  }

  if (!REASON_CODE_PATTERN.test(transition.reasonCode)) {
    throw new Error('The policy transition must include a stable reason code.');
  }

  const reviewedAt = new Date(Date.parse(input.reviewedAt)).toISOString();
  const nextReviewAt = addUtcDays(reviewedAt, transition.intervalDays);

  return {
    applied: true,
    outcome: input.outcome,
    policyVersion: input.policy.version,
    reasonCode: transition.reasonCode,
    snapshot: {
      state: transition.nextState,
      lastReviewedAt: reviewedAt,
      nextReviewAt,
      reviewIntervalDays: transition.intervalDays,
    },
  };
}