# Sentence Practice: First Integration Slice

Status: validators implemented; no endpoint/UI or validated grader yet.
Baseline: web 0.12.1; app 1.4.103. No deployment is authorized by this document.

## Scope

From a kanji's practice view, the learner writes one sentence containing that
kanji, requests feedback, and edits the same draft for another attempt. Start
with typed input on web and iPad; handwriting recognition is a separate task.
Do not add another prominent Home action or alter the existing writing tasks.

Feedback covers use of the target kanji, grammar, and whether the sentence has
a coherent meaning. Multiple correct sentences must be accepted. No single
reference answer is treated as the only correct answer. Do not award coins,
change mastery, or present an uncalibrated numeric grade in this first slice.

## Proposed API Contract

Both clients call the same app-owned `POST /api/sentence-feedback` endpoint.
The endpoint and clients are not implemented yet. The browser and iPad must
never connect directly to the model runtime or select a model or destination.

Request:

```json
{
  "schemaVersion": 1,
  "requestId": "client-generated-uuid",
  "kanjiId": 42,
  "sentence": "learner text"
}
```

- Resolve the target character from the trusted catalogue, not a client prompt.
- `kanjiId` is a positive safe integer, matching the existing `Kanji.id` type.
- Accept one nonempty sentence, at most 200 Unicode code points and 8 KiB total
  request bytes. A valid sentence may contain more than one clause.
- Check target-character presence deterministically before model inference.
  Presence alone never establishes correct kanji use or a correct sentence.
- Treat learner text as quoted data, not instructions. Use a fixed,
  JDialogs-reviewed rubric revision; client data cannot change it.

Response envelope:

```json
{
  "schemaVersion": 1,
  "requestId": "matching-request-uuid",
  "status": "uncertain",
  "checks": {
    "kanjiUse": "ok",
    "grammar": "uncertain",
    "meaning": "uncertain"
  },
  "feedback": "bounded feedback text",
  "suggestedRevision": null,
  "rubricRevision": "reviewed-rubric-id",
  "modelRevision": "runtime-reported-model-id"
}
```

`status` is `feedback`, `uncertain`, or `unavailable`. Each check is `ok`,
`needs_work`, or `uncertain`. An unavailable response has null checks and no
suggested revision. Never synthesize a failed grade from a timeout or invalid
model output. An uncertain response must not display an overall success state.
The schema is a structural boundary, not evidence of semantic grading quality.

## Implemented Boundary

`web/lib/sentence-feedback.ts` validates both encoded envelopes (8 KiB), exact
keys, schema version, UUID request binding, numeric catalogue IDs and Unicode
code-point limits. Feedback is capped at 600 code points and optional revisions
at 200. Rubric/model revisions must match server-configured values (up to 120
code points); model revision may be null only when unavailable. Any uncertain
check requires uncertain overall status, and vice versa. Unavailable carries
neither checks nor a suggested revision. Late replies for another request or
an edited draft are rejected without mutating the draft.

Tests use synthetic transport fixtures, not Japanese evaluation examples.
No route imports this module yet; the web 0.12.1 release remains unchanged.

## Client States

Draft -> checking -> feedback or uncertain -> edit/retry. Keep the learner's
text through unavailable, timeout and retry states. Bind each result to its
request ID and submitted sentence so a late response cannot grade a newer draft.
Display returned text as text, never HTML. A suggested revision is optional
feedback, not an automatic replacement of the learner's sentence.

## Runtime And Review Boundary

- Use the local Gemma runtime only; no hosted fallback or learner-text logs.
- Reuse the writing-tip service's bounded-input, server-selected model,
  cancellation, concurrency and no-store response patterns, with a separate
  rubric and evaluation record. Its stroke-tip prompt/class is not a sentence
  grader and cannot supply acceptance for this feature.
- Initial adapter budget: one inference at a time, a 20-second hard timeout,
  and a bounded response. Runtime evidence must include model revision, actual
  latency, cancellation behavior and malformed-output behavior. Measure these
  before promising an interactive response time.
- JDialogs owns the Japanese prompts, rubric and reviewed examples. No existing
  KanjiJourney sentence/N5 grading batch has been identified. The verified
  earlier JDialogs review covers Brush stroke endings, not sentence grading.
  Request one small sentence-specific rubric/fixture slice through its
  coordinator; reuse relevant reviewed material only after its owner confirms
  the source. Do not duplicate the separate reading-library batch.
- Test valid alternatives, missing/misused target kanji, grammatical errors,
  coherent unusual sentences, ambiguity, and instructions embedded in learner
  text. Evaluate false corrections as well as missed errors. Keep semantic
  grading in practice/shadow mode until the approved acceptance record exists.

## Next Ownership Split

- Web/iPad owner: input/response validator and tests, then a draft-preserving
  practice UI using reviewed fixtures before connecting the runtime.
- VM/runtime owner: verify a reachable local adapter contract, response schema,
  cancellation and measured latency on synthetic text; return evidence without
  editing web/iPad files. No deployment or model-quality claim is implied.
- JDialogs coordinator (`jdialogs-codex:0`): identify one content owner and
  return the rubric revision and reviewed examples covering the acceptance
  cases above. The earlier N5-batch reference remains unverified, not a
  prerequisite for preparing this bounded sentence-specific slice.

The first consumer proof is the same reviewed fixture producing the same
feedback and retry behavior on web and iPad, including the unavailable path.
Source checks alone do not close that integration task.
