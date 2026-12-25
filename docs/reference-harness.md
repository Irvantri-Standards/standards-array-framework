# SAF v0.5.0 reference verification harness

**Status:** Draft verification tooling for CI and local use ([Issue #26](https://github.com/Irvantri-Standards/standards-array-framework/issues/26)). The harness has no normative status.
**Date:** 2026-12-16  
**Pinned subject:** [SAF-CORE v0.5.0 Draft](../SAF-CORE.md) (merged at `533d46c9a8560d3a55a18ef507b316c429ff995b`) and [conformance-test catalog](conformance-test-catalog.md) (synchronized at `b0600190e4ef8a8bca8fd5f6bc669d7acd013f17`).

## 1. Purpose and limits

- `scripts/saf-reference.mjs` provides pure, dependency-free in-memory reference functions for SAF logical geometry, array/region notation, Field identity, dependency rules (`D1`–`D5`, `I9`, cross-array acyclicity), exact `BigInt` rational arithmetic, unit compatibility, seven semantic value states, policy precedence, Yield (`T01`), and applicable cross-foot/tolerance checks (`T02`).
- `scripts/saf-reference.test.mjs` maps all **50 catalog case IDs** (`SAF-S01`–`SAF-E06`) to explicit synthetic fixtures with independent expected values and asserts exact 1:1 parity against [docs/conformance-test-catalog.md](conformance-test-catalog.md).
- **Explicit limits:**
  - Inputs are trusted in-memory synthetic fixtures only — no `eval`, no network access, no arbitrary file writes, and zero external dependencies.
  - `SAF-E05` checks spreadsheet dataset arithmetic only; Excel runtime evaluation remains separate.
  - `SAF-E06` parses the illustrative JSON block in [SAF-CORE.md](../SAF-CORE.md) §14.2 for JSON syntax only, not schema, expression grammar, or semantic conformance.
  - Regression checks outside the catalog run in the same command and are counted separately.
  - SAF-CORE §9 does not define `skip` for a row expression that is not a reduction (`SUB`, `MUL`, `DIV`). The harness returns a derivation error there; this is a tool limit, not a rule.
  - Passing does not certify external implementations or constitute formal `G03` Inspection approval.

## 2. Manual execution command

On every pull request, the [CI workflow](../.github/workflows/ci.yml) runs `node scripts/saf-reference.test.mjs` with Node.js 22 as a separate step in the required `verify` job. A nonzero exit fails the job. The documentation and policy checks remain in `scripts/verify.mjs`.

To include syntax checks locally, run from the repository root with Node.js 22. No package installation is needed.

```sh
node --check scripts/saf-reference.mjs && node --check scripts/saf-reference.test.mjs && node scripts/saf-reference.test.mjs
```

The runner prints the Node.js runtime version and totals (`PASS`, `FAIL`, `NOT RUN`) and exits nonzero on any failure, duplicate/missing catalog ID, or unexpected skip.

## 3. Catalog coverage summary

| Section | Case IDs | Count | Verification scope |
| :--- | :--- | ---: | :--- |
| Structure, notation & identity | `SAF-S01`–`SAF-S10` | 10 | Four array forms, 36 geometry combinations, invalid structure rejection, absent-region reference rejection, array-name & intersection syntax, stable Field IDs |
| Contracts & dependency graph | `SAF-D01`–`SAF-D09` | 9 | Cross-field Global, undeclared input rejection, `D1`–`D5` forbidden edges, row overrides, `NONE` positions, cross-array acyclicity, missing Global contract rejection |
| Yield, cross-foot & reconciliation | `SAF-Y01`–`SAF-Y06`, `SAF-C01`–`SAF-C07` | 13 | Nucleus-wide, Global–Total, Consolidation match/mismatch, `T01` Yield `NONE` prohibition, `T02` override cross-foot applicability, exact & absolute tolerance, incomplete consolidation rejection |
| Types, states & execution policies | `SAF-V01`–`SAF-V12` | 12 | Numeric identifiers, unit multiplication & incompatibility, seven distinct semantic states, empty-cell (`skip`/`zero`/`propagate`/`error`) & empty-input policies, division by zero, relative tolerance rules, precedence, `I9` profile limits |
| Worked-example reference cases | `SAF-E01`–`SAF-E06` | 6 | Inventory, invoice, quarterly sales, cargo draft-survey, §14.1 spreadsheet arithmetic (`E05`), §14.2 JSON syntax (`E06`) |
| **Total** | | **50** | **1:1 verified parity with `docs/conformance-test-catalog.md`** |
