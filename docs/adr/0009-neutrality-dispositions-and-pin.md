# 0009. Record neutrality dispositions and re-pin the report-only checker

- **Status:** Accepted, amended by [0012](0012-neutrality-operations-and-coverage.md)
- **Date:** 2026-12-24
- **Effective date:** When the PR introducing this record is squash-merged into `main`.
- **Context:** The report-only neutrality job (`REC-A04-095`) finds no blocking item here. It lists two `native-import` items for a reviewer, and `G01 §5.12.8` asks for a recorded disposition of each.
- **Decision:**
  1. **`scripts/file_maintainability.py` line 5, intrinsic.** It imports `subprocess` only to run `git` with an argument list. Comparing Git revisions needs Git. It finds its files from its own location. Without Git it exits with status 2 and says what is missing.
  2. **`scripts/neutrality.test.mjs` line 5, intrinsic.** It imports `child_process` to run `git` and the current Node executable (`process.execPath`). It tests the relocated checkout and the missing-Git stop.
  3. **Mapping:** The profile maps `scripts/file_maintainability.py` to the `verify` operation as shared code. That operation means the checker scans the path. It does not claim that the Python job has been tested as a separate environment. Both scripts cite profile decision `D2`.
  4. **Pins:** The checker and policy move from Standards Design `0e329e9c3bf7a2b7ec563512ff47e9b87423e7c9` to `3b139602bc7803a298740833e1b254ba05e54a0f`. The checker digest changes. The policy file is the same, so its digest does not.
- **Coverage:** On base commit `6b210fddf1f4f850ce003ee5f4f5216bfc3a0947`, 37 of 37 tracked paths were scanned. With this change alone, 38 of 38 were; the added path is this record. None is excluded. Both runs report 0 blocking and 2 review items. The items stay in the report because a disposition does not hide a finding.
- **Transition:** The job reads its binding from the base commit. On the pull request, and on the push that merges it, the old binding does not match the new profile, so the report is expected to read `incomplete, stage profile`. The next pull request after the merge uses the new pins.
- **Limits:** The job stays report-only and is not a required check. Its reports are not conformance evidence (`H01 §5.10.2`). Enforcing mode needs a trust source outside the change under test and a separate Owner decision.
- **Alternatives:** Excluding the paths was rejected because it would hide the items. Declaring adapters was rejected because neither script supports a particular host.
- **To undo:** Supersede this record and restore the earlier pins and profile.
- **Tracking:** [SAF #65](https://github.com/Irvantri-Standards/standards-array-framework/issues/65)
