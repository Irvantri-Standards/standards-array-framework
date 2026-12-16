# SAF conformance-test catalog

**Status:** Informative candidate test catalog; not an executable suite or Approved specification.  
**Date:** 2026-12-15  
**Subject:** [SAF-CORE v0.5.0 Draft](https://github.com/Irvantri-Standards/standards-array-framework/blob/533d46c9a8560d3a55a18ef507b316c429ff995b/SAF-CORE.md), merged through PR #24. T01 and T02 are current draft requirements ([owner decision](https://github.com/Irvantri-Standards/standards-array-framework/issues/20#issuecomment-7726689885)); neither this draft nor the catalog is an Approved baseline. The catalog retains the 50 original case IDs.

## 1. Purpose and execution rules

Use this catalog to review declarations and expected results independent of storage or programming language. It does not define a serialization, implementation API, universal profile, operation catalog, or universal error code. Test identifiers are catalog-local. This is a candidate for technical reviewer validation before it becomes an implementation test suite.

Each case has a declared fixture, core section and expected outcome. PASS means the implementation or reviewer obtains the specified outcome, including rejection for a negative case. REJECT means the tested declaration or claimed validation result violates the cited rule; it does not prescribe an exception type. NOT APPLICABLE describes a check or structurally present value as indicated in context, not a failed test or absent region. If the implementation cannot run a case, record NOT RUN and why. Do not treat an omitted test as passed.

### Fixture conventions

The following choices are **test-fixture declarations only**, not SAF defaults:

- Unless stated otherwise, each named array has one Header row, one Condition column, stable Field identifiers, externally supplied unique row labels, declared form, and all Detail rows eligible. Fields used in arithmetic have compatible quantity units `item`, unless the case declares other units.
- For numeric fixtures, use exact integer or decimal arithmetic, no intermediate rounding, SUM as arithmetic sum, AVG as arithmetic mean, and COUNT as the number of eligible populated inputs. Empty cells and invalid or exceptional inputs use declared error behavior; empty input sets produce an unavailable result unless overridden in the case. Exact comparison applies unless a tolerance is stated.
- In Full or Global-only fixtures, each applicable Global contract sums its stated Field across eligible Detail rows, unless otherwise specified. In Full or Total-only fixtures, Total sums the stated eligible quantity Fields in the same row unless otherwise specified. In Full fixtures, default **for this fixture only** is an explicitly declared Global–Total Yield summing applicable Detail Total results; any alternative must be stated. Cases that select NONE declare that position not applicable and exclude it from numerical operations only where specified. Missing declarations in negative cases are intentional.
- Common fixture Q uses two Fields x and y, both quantities in items, and Detail rows (2, 3) and (4, 5). Its Global results are (6, 8), Total results (5, 9), and declared Yield 14. Source-only, Global-only and Total-only variants omit the corresponding regions and contracts; no references to absent regions remain.
- Where a case tests a single invalid declaration, other applicable declarations are valid and unchanged. Negative dependency tests concern validation of the declaration graph, not the numerical output.

## 2. Structure, notation and identity

| ID | Core | Fixture / variation | Expected outcome |
| --- | --- | --- | --- |
| SAF-S01 | §4; I1–I3 | Q Full; zero Detail rows, one Field, with declared empty-input behavior | Minimum 2 × 3; Detail and Nucleus present but empty; Global/Total present; Yield exists. |
| SAF-S02 | §4 | Global-only variant with zero Detail, one Field | Minimum 2 × 2; Total and Yield absent; Global exists. |
| SAF-S03 | §4 | Total-only variant with zero Detail, one Field | Minimum 1 × 3; Global and Yield absent; Total present but has no Detail result cells. |
| SAF-S04 | §4; I2 | Source-only variant with zero Detail, one Field | Minimum 1 × 2; no internal derivation requirement; Body and Nucleus coincide and are empty. |
| SAF-S05 | §4; I1 | For each form, Detail counts 0, 1, 3 and Field counts 1, 2, 4 | 36 combinations: rows = 1 + Detail + Global-presence; columns = 1 + Fields + Total-presence. Body cell count equals sum of its disjoint intersections. |
| SAF-S06 | §3–4 | Declare Full but omit Total; or put Global before Detail; or have zero Fields; or two logical Header rows | REJECT each variation separately. |
| SAF-S07 | §4–5 | Global-only array, reference its omitted Yield as an input | REJECT; absence is not an empty, zero or not-applicable cell. |
| SAF-S08 | §5 | Array names `plan`, `plan2`, `Plan`, `plan_a`; evaluate separately | Only plan meets core array-name syntax. |
| SAF-S09 | §5 | Q Full: q.a, q.h.c, q.n, q.d.f, q.y, q.g.t; then q.r.f | First six references valid, paired names identify same regions; q.r.f invalid composite-row notation. |
| SAF-S10 | §5 | Q: rename display label x to Quantity while retaining ID x and contract reference x; then duplicate ID x on y | Rename preserves identity; duplicate ID rejected. Display label is not the contract identifier. |

## 3. Contracts and dependency graph

| ID | Core | Fixture / variation | Expected outcome |
| --- | --- | --- | --- |
| SAF-D01 | §6–7; D1 | Global associated with x declares x and y as inputs, sums all values of both eligible Fields in Q | 14 items; association with x does not restrict inputs to x. |
| SAF-D02 | §7 | Same Global expression as D01 but declares only x as input | REJECT undeclared y numerical input. |
| SAF-D03 | §6–7; D1–D3 | Global reads Total, or Total reads Global, or either reads Yield; test each edge separately | REJECT each forbidden dependency. |
| SAF-D04 | §6–7; D2 | Q Total references x from another Detail row | REJECT; Total numerical inputs remain within its own Detail row. |
| SAF-D05 | §7 | Q: Total default SUM(x,y); row 2 overrides to x × 2, output items, declared unitless multiplier | Totals 5 and 8; override scoped to row 2; explicitly declared Yield sum 13. Additive cross-foot not applicable to these unlike transformations (see SAF-C04). |
| SAF-D06 | §7, §9 | Q: Global y = NONE, row 2 Total = NONE; Yield explicitly sums only applicable Total positions | Global y and row 2 Total are not applicable, not absent/zero; Yield 5. |
| SAF-D07 | §6; D5 | Invoice row share reads that invoice's own derived amount as a denominator for an additional derived computation in the same array | REJECT; transfer values to a second SAF array for the share calculation. |
| SAF-D08 | §6; D4–D5 | A's Yield becomes source in B, B computes declared result; add B result feeding a dependent source in A in a second variant | One-way graph acyclic and allowed; feedback variant rejected. |
| SAF-D09 | §7, §10; I7–I8 | Numeric Field has applicable Global but operation missing and no applicable profile supplies it | REJECT; numeric storage does not imply SUM. |

## 4. Yield, cross-foot and reconciliation

| ID | Core | Fixture / variation | Expected outcome |
| --- | --- | --- | --- |
| SAF-Y01 | §8 | Q Full: explicitly declare Nucleus-wide SUM over x and y | 14 items. Default mode alone does not imply SUM. |
| SAF-Y02 | §8 | Q Full: Global–Total selects and sums Global x and y only; repeat using Total only | Each gives 14; use of both directional regions not required. |
| SAF-Y03 | §8 | Q Full: Consolidation compares selected Global sum 6 + 8 with Total sum 5 + 9, exact tolerance, agreed amount on match, derivation error on mismatch | 14 items on match; simulated erroneous Total result 10 instead of 9 yields specified mismatch error. |
| SAF-Y04 | §8 | Full array has no Yield operation and no profile supplies one | REJECT missing derivation even if mode is given. |
| SAF-Y05 | §8, v0.5.0 T01 | Full array declares Yield operation NONE | REJECT under v0.5.0; historical v0.4.0 ambiguity resolved in #20. |
| SAF-Y06 | §4, §7–9, v0.5.0 T01 | Full with zero Detail rows, explicit Nucleus-wide SUM and unavailable empty-input result | Yield remains structurally present; unavailable result does not imply operation NONE. |
| SAF-C01 | §10 | Q additive Global and Total with equivalent declared contributions, units and policies | Both directional sums 14; cross-foot comparison required and passes. |
| SAF-C02 | §9–10 | Same declared equivalent contributions as C01 but candidate Total results 5 and 10 | Cross-foot validation fails; 15 differs from 14 under exact comparison. |
| SAF-C03 | §9–10 | Compare 14.000 and 14.004 items under absolute tolerance 0.005 items; repeat with 14.006 | First passes, second fails; stored values unchanged. These are comparison inputs, not rounded outputs. |
| SAF-C04 | §10, v0.5.0 T02 | D05 row override; or row 2 excludes y while Global includes all; both overrides valid and declared | Additive cross-foot NOT APPLICABLE to unequal contributions/transformations. Valid override not rejected solely for this reason under v0.5.0. |
| SAF-C05 | §10, v0.5.0 T02 | Q row override still uses equivalent x+y contribution and policies | Comparison remains required; 14 vs 14 passes. |
| SAF-C06 | §8–10, §12 | Invoice Global quantity items and Total USD; no compatible transformation declared | Additive cross-foot NOT APPLICABLE; a declared arithmetic sum or comparison combining incompatible units without conversion is rejected. |
| SAF-C07 | §8, §9 | Consolidation supplies neither agreement/mismatch result policy nor defined profile | REJECT incomplete declaration. |

## 5. Types, states and execution policies

| ID | Core | Fixture / variation | Expected outcome |
| --- | --- | --- | --- |
| SAF-V01 | §9 | Numeric identifiers stored as integers; contract has no declared operation | No inferred mathematical semantics; if applicable derived contract missing, reject. |
| SAF-V02 | §9 | Explicit expression 10 items × USD 5.00/item; output USD | USD 50.00; output units consistent. |
| SAF-V03 | §9 | Sum 10 items and USD 5.00 without declared compatible conversion | REJECT incompatible input quantities. |
| SAF-V04 | §9 | Distinguish populated 0, intentionally empty, platform null, invalid, unavailable, derivation error and not applicable; no profile maps states | Seven semantic state distinctions preserved; zero populated; omitted region separate from all seven states. |
| SAF-V05 | §9 | SUM of 10, empty, 20 with skip, zero, propagate, error policies separately | 30, 30, empty, derivation error respectively. |
| SAF-V06 | §9 | AVG of 10, empty, 20, with skip then zero | 15 then 10; policies not interchangeable. |
| SAF-V07 | §4, §9 | No Detail rows; or all eligible inputs skipped. Explicit SUM empty-input = unavailable; repeat explicit SUM empty-input = zero | Unavailable then 0 for each declared policy; no universal SUM result for empty inputs. |
| SAF-V08 | §7, §9 | AVG over no eligible inputs with no declared empty-input policy or profile | REJECT incomplete declaration, not automatic zero. |
| SAF-V09 | §7, §9 | Row expression x / y with x=2 and y=0, strict declared division-by-zero error policy | Derivation error, not empty or not applicable. |
| SAF-V10 | §9 | Relative tolerance given without reference scale or near-zero rule, no profile | REJECT incomplete comparison rule. |
| SAF-V11 | §9–10 | Profile empty-cell = skip; array empty-cell = zero; explicit Field Global override = error; input 10, empty, 20 in that Field | Applicable override wins, derivation error; other Fields retain applicable array policy. |
| SAF-V12 | §9–10; I9 | Profile permits Global to read Total or override removes required Field region | REJECT; configurable profile cannot override essential structure/dependency rules. |

## 6. Worked-example reference cases

| ID | Core | Fixture / arithmetic | Expected outcome |
| --- | --- | --- | --- |
| SAF-E01 | §12 | Source-only inventory rows Widget/Component/10, Gadget/Assembly/6, Bolt/Fastener/100 | Three Detail rows, two Fields; Body and Nucleus coincide; no internal derivation. |
| SAF-E02 | §12 | Invoice rows quantity/rate (10,5.00), (6,12.50), (100,0.25); Global quantity SUM, rate NONE, Total product, Yield Total SUM | Global 116 items; Total USD 50.00, 75.00, 25.00; Yield USD 150.00. Cross-foot inapplicable. |
| SAF-E03 | §13.1 | Quarterly rows (10,20,30), (5,15,25), (8,12,20); all eligible SUM | Global 23,47,75; Total 60,45,40; Yield/cross-foot 145. |
| SAF-E04 | §13.2 | Cargo rows (4500,12300), (4200,12000); tonnes; Total final minus initial, Yield Total SUM | Global 8700,24300 t; Total 7800,7800 t; Yield 15600 t. Declared domain reconciliation only. |
| SAF-E05 | §14.1 | Spreadsheet dataset (5000,5200), (4800,5100), (5100,5150); tonnes | Arithmetic Global 14900,15450; Total 200,300,50; Yield 550. Excel runtime test separate. |
| SAF-E06 | §14.2 | Parse JSON block in cited source | Valid JSON syntax. Not schema, expression grammar, semantic or execution conformance. |

## 7. Results record and limits

For each run or human review, record case ID, exact core edition and commit, declaration/fixture, effective profile and overrides, implementation/runtime version if applicable, actual result, expected result, verdict, evidence and reviewer. Distinguish structural validation from metadata, dependency, calculation and host-specific checks. Record negative cases as passed only when the expected rejection is observed. Pin the exact merged v0.5.0 core commit above when executing these cases. T01/T02 are current draft requirements; do not treat them as historical v0.4.0 requirements.

| Case ID | Core ref | Implementation / method | Expected | Actual | Verdict | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| Example record | Exact commit | Not run | See case | Not observed | NOT RUN | — |

The catalog itself has not been executed against a conforming implementation. The earlier [preliminary verification](https://github.com/Irvantri-Standards/standards-array-framework/issues/20) recalculated literal geometry and worked examples and parsed JSON, but did not exercise a SAF validator, Excel runtime or implementation. The repository CI checks documentation and static policy, not these semantic cases. The catalog needs qualified technical review and executable, host-independent fixture coverage before being used as a formal acceptance gate. The separate [reference harness issue](https://github.com/Irvantri-Standards/standards-array-framework/issues/26) tracks this work; no harness result or formal approval is claimed.
