# Evals

`cases.json` lists scenarios for checking that the skills change agent behaviour for the better.

1. For every case, run the prompt in a clean session **without** the skills installed, then again **with** them (`subagent-chain install`).
2. Mark each `expect` item as observed / not observed.
3. Compare the two runs. A skill that does not move any expectation, or that makes `trivial-edit` heavier, should be trimmed.

These are manual or harness-driven; the repo's tests only validate the file's structure.
