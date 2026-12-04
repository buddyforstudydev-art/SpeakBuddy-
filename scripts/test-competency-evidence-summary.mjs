import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/competencyEvidenceSummary.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(compiled.outputText, { exports: moduleContext.exports, module: moduleContext });
const { summarizeCompetencyEvidence } = moduleContext.exports;

function observation({
  eventId, competencyId = 'speaking-production', taskId = 'task-01',
  status = 'eligible', reasonCode = 'ELIGIBLE',
  observedAt = '2026-12-04T10:00:00Z', assessmentVersion = 'rubric-v1',
} = {}) {
  const candidate = {
    eventId, attemptId: 'attempt-' + eventId, taskId, competencyId,
    assessmentVersion, responseMode: 'spoken', requiresSpokenResponse: true,
    requiresIndependentRecall: true, independentRecallDemonstrated: true,
    promptRepeated: false, responseAssessability: 'assessable',
    deviceMode: 'normal', speechRecognitionConfidence: 0.95,
  };
  return {
    candidate, observedAt,
    decision: {
      status, reasonCode, policyVersion: 'policy-v1',
      eventId, attemptId: candidate.attemptId, taskId, competencyId, assessmentVersion,
    },
  };
}

test('summarizes eligible evidence counts, distinct tasks and most recent valid observation', () => {
  const result = summarizeCompetencyEvidence({
    competencyIds: ['speaking-production'],
    observations: [
      observation({ eventId: 'event-1', taskId: 'task-01', observedAt: '2026-12-03T10:00:00Z' }),
      observation({ eventId: 'event-2', taskId: 'task-02', observedAt: '2026-12-04T10:00:00+05:30' }),
    ],
  });
  const summary = result.summaries[0];
  assert.equal(summary.status, 'evidence_available');
  assert.equal(summary.observationCount, 2);
  assert.equal(summary.eligibleEvidenceCount, 2);
  assert.equal(summary.distinctValidTaskCount, 2);
  assert.equal(summary.lastValidEvidenceAt, '2026-12-04T04:30:00.000Z');
  assert.deepEqual(JSON.parse(JSON.stringify(summary.assessmentVersions)), ['rubric-v1']);
  assert.equal(Object.hasOwn(summary, 'estimate'), false);
  assert.equal(Object.hasOwn(summary, 'mastery'), false);
  assert.equal(Object.hasOwn(summary, 'cefrLevel'), false);
});

test('keeps excluded and inconclusive observations out of valid evidence count', () => {
  const result = summarizeCompetencyEvidence({
    competencyIds: ['speaking-production'],
    observations: [
      observation({ eventId: 'valid-1' }),
      observation({ eventId: 'excluded-1', status: 'excluded', reasonCode: 'TASK_SKIPPED' }),
      observation({ eventId: 'inconclusive-1', status: 'inconclusive', reasonCode: 'SPEECH_CONFIDENCE_BELOW_THRESHOLD' }),
    ],
  });
  const summary = result.summaries[0];
  assert.equal(summary.observationCount, 3);
  assert.equal(summary.eligibleEvidenceCount, 1);
  assert.equal(summary.excludedObservationCount, 1);
  assert.equal(summary.inconclusiveObservationCount, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(summary.excludedReasonCounts)), { TASK_SKIPPED: 1 });
  assert.deepEqual(JSON.parse(JSON.stringify(summary.inconclusiveReasonCounts)), { SPEECH_CONFIDENCE_BELOW_THRESHOLD: 1 });
});

test('reports no valid evidence without manufacturing zero scores or estimates', () => {
  const result = summarizeCompetencyEvidence({
    competencyIds: ['speaking-production', 'listening-comprehension'],
    observations: [
      observation({ eventId: 'excluded-only', status: 'excluded', reasonCode: 'TASK_SKIPPED' }),
    ],
  });
  const speaking = result.summaries.find((item) => item.competencyId === 'speaking-production');
  const listening = result.summaries.find((item) => item.competencyId === 'listening-comprehension');
  assert.equal(speaking.status, 'no_valid_evidence');
  assert.equal(speaking.lastValidEvidenceAt, null);
  assert.equal(speaking.eligibleEvidenceCount, 0);
  assert.equal(listening.status, 'no_valid_evidence');
  assert.equal(listening.observationCount, 0);
});

test('preserves assessment versions rather than comparing incompatible scoring versions', () => {
  const result = summarizeCompetencyEvidence({
    competencyIds: ['speaking-production'],
    observations: [
      observation({ eventId: 'version-1', assessmentVersion: 'rubric-v1' }),
      observation({ eventId: 'version-2', assessmentVersion: 'rubric-v2' }),
    ],
  });
  assert.deepEqual(JSON.parse(JSON.stringify(result.summaries[0].assessmentVersions)), ['rubric-v1', 'rubric-v2']);
});

test('rejects duplicate event delivery, mismatched decisions and unknown competency IDs', () => {
  const duplicate = observation({ eventId: 'duplicate-event' });
  assert.throws(() => summarizeCompetencyEvidence({
    competencyIds: ['speaking-production'], observations: [duplicate, duplicate],
  }), /event IDs must be unique/);
  const mismatch = observation({ eventId: 'mismatch-event' });
  mismatch.decision = { ...mismatch.decision, competencyId: 'listening-comprehension' };
  assert.throws(() => summarizeCompetencyEvidence({
    competencyIds: ['speaking-production'], observations: [mismatch],
  }), /does not match its observation/);
  assert.throws(() => summarizeCompetencyEvidence({
    competencyIds: ['speaking-production'],
    observations: [observation({ eventId: 'unknown-competency', competencyId: 'unknown' })],
  }), /not requested in this summary/);
});

test('validates time zones, identifiers and unique requested competency IDs', () => {
  assert.throws(() => summarizeCompetencyEvidence({
    competencyIds: ['speaking-production'],
    observations: [observation({ eventId: 'bad-time', observedAt: '2026-12-04T10:00:00' })],
  }), /explicit time zone/);
  assert.throws(() => summarizeCompetencyEvidence({
    competencyIds: ['bad id'], observations: [],
  }), /stable identifier/);
  assert.throws(() => summarizeCompetencyEvidence({
    competencyIds: ['speaking-production', 'speaking-production'], observations: [],
  }), /must be unique/);
});