# Comfortable face scan follow-up - 7 November 2026

Owner evidence (Samsung S24): eye scan mostly works, upward gaze is uncomfortable; extreme profile tracking loss incorrectly requests one face; special expressions are difficult; spoken cues repeat; vibration is not felt in the latest test. Earlier reports of felt vibration are historical, not proof of current hardware behavior.

## Changes

- The main scan remains nine measured views. A geometric saved-view map turns green only from durable coverage. Camera, dominant instruction and Pause precede the map on short screens.
- Results offer an optional natural smile (either closed or toothy), eye directions, extra profiles and the full expression set. A natural smile returns to results after one saved photo. Any supplement can end without filling missing coverage.
- Expressions use the existing bounded original-frame collector and sequential background saves. The final encoded JPEG must independently support the expression and frontal pose. Missing blendshapes never count as a neutral expression.
- Zero faces prompts a return toward the camera; multiple faces retain the one-person warning. A stale pose cannot keep the motion example active after tracking is lost.
- English speech waits 800 ms for a cue to settle, leaves at least six seconds between cues, suppresses the same phrase for 30 seconds, and does not interrupt an active utterance. Device voice selection is unchanged; natural timbre is not guaranteed.
- Saved-photo vibration requests 60 ms; return requests 45/90/45 ms. An explicit test reports unavailable, rejected or requested. Requested does not establish physical vibration. Sound and visible saved indicators remain available.

## Quality and migration

No numerical image-quality floor, gaze confidence/margin, pose tolerance, expression confidence, score weight, readiness cutoff or retry limit was lowered. Stage-three collection no longer additionally blocks on the face-size soft target or angular velocity: actual JPEG quality and expression evidence decide acceptance, consistent with continuous head/eye collection. Data are insufficient to compute real-device before/after acceptance or fairness rates. Do not label this calibrated or equivalent to Face ID.

Supplement scope is optional persisted progress. Existing sessions, photo IDs and metadata remain intact. Deferred/failed positions remain deferred; choosing a supplement does not reopen their attempt allowance or reset global prompts/session time. No dependencies, external image service or new upload path.

## Acceptance

Unit and browser verification recorded in DELIVERY_STATUS. Physical S24 acceptance remains open: a comfortable upward gaze must be allowed to remain missing; test a natural smile, profile recovery, feedback test, English voice repetition and actual saved counts. Synthetic tests cannot establish real gaze accuracy, natural voice quality, vibration or native 4K thermal behavior.
