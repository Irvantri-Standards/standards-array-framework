# 0015. Use the shared file-size checker

- **Status:** Accepted
- **Date:** 2026-12-26
- **Effective date:** When the PR introducing this record is squash-merged into `main`.
- **Amends:** decision 2 of [ADR 0012](0012-neutrality-operations-and-coverage.md), about how the size report runs.
- **Context:** Standards Design, Standards Pageworks and this repository each kept their own version of the file-size checker. Standards Hub now owns one version. The Repository Owner chose identical copies on 2026-12-25, as the [contract](https://github.com/Irvantri-Standards/standards-design/blob/main/07_Documentation/99_Plans/specs/2026-12-25-file-maintainability-contract.md) records. [SAF #92](https://github.com/Irvantri-Standards/standards-array-framework/issues/92) compared both checkers here and found no difference.
- **Decision:**
  1. `scripts/file_maintainability.py` is an identical copy of the file in `standards-hub` at `22a33539c82c4e66f49b4ea30aa163ed929ef122`. It is changed only there.
  2. `scripts/verify.mjs` records the `SHA-256` digest and the commit. It fails when the copy differs, apart from line endings, or when the workflow is pinned to another commit.
  3. The report on pull requests comes from the shared workflow at the same commit. The policy, exclusions and starting inventory stay in this repository.
  4. The tests of the checker still run here on every pull request, on `ubuntu-24.04` with Python 3.12.
- **Consequence:** The local command stays the same and works offline. A new version needs one R2 pull request here. A report that cannot be made now fails its job, which earlier passed. The job is not a Required Check, so it does not block a merge. A policy file with an error now stops with exit code 2 and a short message.
- **Neutrality:** The paths, operations and dispositions in the profile are unchanged. The checker still imports `subprocess` only to run Git, and finds its files from its own location.
- **Alternatives:** Running the checker only from Standards Hub was rejected, because contributors would lose the local command.
- **To undo:** Revert the pull request.
- **Tracking:** [SAF #94](https://github.com/Irvantri-Standards/standards-array-framework/issues/94)
