# 0010. Call the shared report-only neutrality check

- **Status:** Superseded by [0011](0011-enforcing-neutrality-scan.md)
- **Date:** 2026-12-25
- **Effective date:** When the PR introducing this record is squash-merged into `main`.
- **Context:** The `neutrality` job reads its pins from this repository and runs from a workflow that a pull request can edit. A pull request could therefore weaken its own check. The hosted rehearsal ([evidence](https://github.com/Irvantri-Standards/standards-design/issues/388#issuecomment-8058730425)) showed that an independent GitHub App refuses a removed scan, a look-alike scan and a replaced report.
- **Decision:**
  1. Every pull request to `main` calls the shared workflow in [standards-hub](https://github.com/Irvantri-Standards/standards-hub) at a full commit. Its trust manifest and pins are in Standards Design, outside this repository.
  2. The GitHub App `standards-neutrality` checks that evidence on the exact head commit and posts the advisory check `standards-neutrality`. It has Checks write, Actions read and Contents read, and no other write access.
  3. The existing `neutrality` job stays during the trial, so the two results can be compared. Removing it needs a separate change.
- **Limits:** Report-only. Neither check is required, and neither is conformance evidence (`H01 §5.10.2`). An App result of success means the scan ran properly and its report is complete. It does not mean that there are no findings. A neutral result does not block a merge. No App result appears if the App or its Cloudflare Worker is unavailable.
- **Alternatives:** Keeping only the local job was rejected because a pull request can edit it. Making the App check required now was rejected because the trial has not run and enforcing mode needs a separate Owner decision.
- **To undo:** Supersede this record and remove the `shared-neutrality` job from `.github/workflows/ci.yml`.
- **Tracking:** [Standards Design #388](https://github.com/Irvantri-Standards/standards-design/issues/388)
