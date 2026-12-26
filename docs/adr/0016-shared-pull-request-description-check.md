# 0016. Use the shared pull request description check

- **Status:** Accepted
- **Date:** 2026-12-26
- **Effective date:** When the PR introducing this record is squash-merged into `main`.
- **Amends:** the operations in decision 2 of [ADR 0012](0012-neutrality-operations-and-coverage.md), by adding one.
- **Context:** Standards Design and Standards Pageworks check every pull request description. This repository did not. The Repository Owner chose identical copies on 2026-12-26, as [Hub #47](https://github.com/Irvantri-Standards/standards-hub/issues/47) records. The platform table listed two platforms, while others opened most of the later pull requests.
- **Decision:**
  1. `scripts/pr_body_check.py` is an identical copy of the file in `standards-hub` at `6d192cb70f07acf5779719c41bfc086220ef7755`. It is changed only there, and `scripts/verify.mjs` fails when the copy differs, apart from line endings.
  2. The job `pr-body-check` runs it on every pull request, with read-only access. It is advisory. Making it a Required Check needs a separate decision of the Repository Owner.
  3. `AGENTS.md` lists Claude (Code / Web), Antigravity and ChatGPT (Codex), because they opened pull requests here. No assurance is claimed for them, and the assessments of the first two platforms are unchanged.
  4. `AGENTS.md` lists the branch types of `G01 §5.5.2`. The checker needs them for pull requests opened from 2026-12-29.
- **Consequence:** A new version of the checker needs one R2 pull request here. New pull requests name `ChatGPT (Codex)` instead of `Codex (Cloud)`. The credentials approach of [ADR 0001](0001-adopt-standards-design.md) stays.
- **Neutrality:** The profile adds the operation `pull-request-check`. The script uses only the Python standard library and starts no other program. Without Python 3.12 the pull request can still be reviewed by hand.
- **Alternatives:** A reusable workflow was rejected in Hub #47, because contributors would lose the check before opening a pull request.
- **To undo:** Revert the pull request.
- **Tracking:** [SAF #96](https://github.com/Irvantri-Standards/standards-array-framework/issues/96)
