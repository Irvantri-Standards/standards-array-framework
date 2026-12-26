# 0012. List every operation in the neutrality profile and record enforcing coverage

- **Status:** Accepted, amended by [0015](0015-shared-file-size-checker.md) and [0016](0016-shared-pull-request-description-check.md)
- **Date:** 2026-12-25
- **Effective date:** When the PR introducing this record is squash-merged into `main`.
- **Amends:** the mapping in [ADR 0009](0009-neutrality-dispositions-and-pin.md), decision 3. Its two dispositions stay.
- **Context:** The [assessment](https://github.com/Irvantri-Standards/standards-design/issues/434#issuecomment-8069406251) found two gaps. The profile listed only the neutrality scan as an operation (`G01 (v8.0.0) §5.12.1`). The change to enforcing mode did not show its coverage before and after (`§5.12.7`).
- **Decision:**
  1. The profile lists the three operations below, each with its environment and tests.
  2. The `File maintainability` workflow runs on `ubuntu-24.04` and stops if Python is not 3.12, so that it matches the profile. It first runs `scripts/test_file_maintainability.py`. The size report itself stays advisory.
  3. The GitHub workflows cite `REC-A04-094`, the Standards Design decision that makes GitHub a required platform.

| Operation | Environment | Required | Tests on every pull request |
| --- | --- | --- | --- |
| `verify`: the shared neutrality scan | `ubuntu-24.04`, Node 22 | Yes | Checker tests in Standards Design; the App verifies each run |
| `repository-check`: reference cases, documents and policy | `ubuntu-24.04`, Node 22 | Yes | `scripts/neutrality.test.mjs`: relocated checkout, missing Git, example removal and line endings |
| `file-size-report`: advisory file sizes | `ubuntu-24.04`, Python 3.12 | No | `scripts/test_file_maintainability.py`: relocated checkout, missing Git and unknown revision |

## Coverage

All runs use checker `3b139602bc7803a298740833e1b254ba05e54a0f`.

| Commit | Mode | Tracked | Scanned | Excluded | Blocking | Review |
| --- | --- | --- | --- | --- | --- | --- |
| `0304940`, before enforcing mode | report-only | 40 | 40 | 0 | 0 | 2 |
| `1f4b298`, enforcing mode | enforcing | 40 | 40 | 0 | 0 | 2 |
| `166890b`, before this change | enforcing | 40 | 40 | 0 | 0 | 2 |
| This change | enforcing | 42 | 42 | 0 | 0 | 3 |

The change to enforcing mode replaced one tracked path with another: `.neutrality/binding.json` was removed and `docs/adr/0011-enforcing-neutrality-scan.md` was added. The two paths added here are this record and the new test.

## Review items

| Path | Disposition | Evidence |
| --- | --- | --- |
| `scripts/file_maintainability.py` | Intrinsic | [ADR 0009](0009-neutrality-dispositions-and-pin.md) |
| `scripts/neutrality.test.mjs` | Intrinsic | [ADR 0009](0009-neutrality-dispositions-and-pin.md) |
| `scripts/test_file_maintainability.py` | Intrinsic | It starts Git and the current Python executable to test the report. It names no shell or fixed path |

- **Limits:** No other operating system or runtime version is claimed. The Python version is the one supplied by the runner image, so an image update can stop the advisory job until this record is revised. This record does not claim conformance.
- **Alternatives:** Listing the size report without tests was rejected, because `H01 (v3.1.0) §5.10.6` requires tests in each claimed environment. Leaving it out was rejected, because the profile would stay incomplete.
- **To undo:** Revert the pull request.
- **Tracking:** [SAF #80](https://github.com/Irvantri-Standards/standards-array-framework/issues/80)
