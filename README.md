# Standards Array Framework (SAF)

A project of **Irvantri Standards**.

SAF is a platform-neutral framework for organizing, interpreting, documenting, deriving, and validating structured two-dimensional arrays. It establishes semantic roles for logical regions, separates source data from derivation, and defines declared, reproducible computational relationships.

**Repository status:** Active. Specification approval and repository maintenance are tracked separately; no retirement is planned (`G01 v8.1.0 §5.13`, [ADR 0014](docs/adr/0014-target-g01-v810.md)).

## Specification

Read [SAF-CORE — Consolidated Master Specification and Guidance](SAF-CORE.md).

**Specification status:** Draft. Version: `v0.5.0` (owner-accepted draft version). Revision date: `2026-12-15`. Baseline: Draft 0.3 (`2026-11-01`). This is not an Approved baseline, and repository activity does not imply formal specification approval.

SAF follows applicable [Standards Design](https://github.com/Irvantri-Standards/standards-design) standards as an internal project specification. It does not enter the Standards Design Library Index as a normative library standard. Formal documents use [Standards Pageworks](https://github.com/Irvantri-Standards/standards-pageworks) and require separate layout and export verification.

The master specification includes the structural model, four array forms, notation, derivation contracts, Yield modes, value semantics, profiles, validation invariants, worked examples, implementation guidance, editorial decisions and open specification items. The separate [conformance-test catalog](docs/conformance-test-catalog.md) defines 50 informative candidate cases for `v0.5.0` Draft, executed by [scripts/saf-reference.test.mjs](scripts/saf-reference.test.mjs) against [scripts/saf-reference.mjs](scripts/saf-reference.mjs) (`node scripts/saf-reference.test.mjs`) and verified in CI (for example, passing `main`-branch run [51819213864](https://github.com/Irvantri-Standards/standards-array-framework/actions/runs/51819213864)). See [docs/reference-harness.md](docs/reference-harness.md) for harness scope and limits; passing draft cases does not confer formal approval.

## Verification

Run local checks from the repository root (Node.js 22 for the CI-required steps; Python 3.12 for the maintainability tests; no package installation required):

```sh
node --check scripts/verify.mjs && node scripts/verify.mjs
node scripts/saf-reference.test.mjs
python3 scripts/test_file_maintainability.py
```

The `verify` job in [.github/workflows/ci.yml](.github/workflows/ci.yml) runs `node scripts/saf-reference.test.mjs` and `node --check scripts/verify.mjs && node scripts/verify.mjs` on pull requests and `main` pushes.

## Governance and development

Use issues to propose clarifications and additions; use pull requests for changes to the master specification. Keep normative core rules distinct from informative examples and implementation proposals. Formal versioning and approval remain subject to Irvantri Standards' decisions.

- [AGENTS.md](AGENTS.md) — operating rules, risk classes, R2 paths, and project profile
- [docs/adr/README.md](docs/adr/README.md) — architecture and governance decision records
- [docs/standards-conformance.md](docs/standards-conformance.md) — Standards Design adoption status and open verification work
- [ADR 0014](docs/adr/0014-target-g01-v810.md) — target `G01 v8.1.0`, including `§5.13` repository retirement rules

## Licensing

No license has been selected for this repository package. Licensing and publication terms are for Irvantri Standards to establish.
