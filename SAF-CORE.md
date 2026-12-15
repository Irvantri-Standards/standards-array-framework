# Standards Array Framework

**Consolidated Master Specification and Guidance**

**Document code:** `SAF-CORE`  
**Version:** `v0.5.0` (owner-accepted draft iteration; not a formal release)  
**Status:** Draft  
**Revision date:** `2026-12-15`  
**Publisher:** Irvantri Standards  
**Owner / Approver:** Pending confirmation by the Repository Owner  
**Baseline:** Draft 0.3, revised `2026-11-01`  
**Classification:** Internal project specification; not an Approved Standards Design library item.

> Draft — v0.5.0 | Non-Binding Working Copy. Do not distribute as an Approved baseline.

A member of Irvantri Group

Earlier conceptual and implementation material is incorporated without changing the baseline's essential rules.

Reading guide: Sections 1–12 define the core and original worked examples. Section 13 adds earlier domain examples. Section 14 provides informative implementation guidance. Section 15 records editorial resolutions, open items and source provenance. Use the GitHub document outline to navigate.

## Applicable Standards Design references

SAF is a project specification that consumes applicable approved Standards Design standards, not an item in its Library Index (A01 §2.2, §5.1.4). The following editions informed this editorial alignment; the latest applicable approved edition prevails. Historical SAF sources are listed separately in Section 15.3.

- [A01 (v4.0.0)](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/A_Governance/A01_Document-Control.md) — §2.2, §5.1.4, §5.5 — project classification, precedence, and adopted draft version convention.
- [A02 (v5.0.0)](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/A_Governance/A02_Taxonomy-and-Naming.md) — §2, §5.7 — taxonomy boundaries and citations.
- [A03 (v1.4.0)](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/A_Governance/A03_Entity-and-Brand-Architecture.md) — §5.1–5.6 — corporate attribution and external offering approval.
- [C01 (v1.1.2)](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/C_Information-and-Verbal/C01_Voice-Tone-and-Plain-Language.md) — §5.3, §5.4, §5.6 — clear writing and en-US.
- [C02 (v1.4.0)](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/C_Information-and-Verbal/C02_Terminology-and-Vocabulary.md) — §5.3–5.4 — registered offerings and status vocabulary.
- [C03 (v1.0.1)](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/C_Information-and-Verbal/C03_Technical-and-UX-Writing.md) — §5.5 — technical documentation.
- [C04 (v1.0.2)](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/C_Information-and-Verbal/C04_Data-Dates-and-Citations.md) — §5.1–5.5 — dates, units, tables, and citations.
- [E01 (v2.7.2)](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/E_Documents-and-Print/E01_Formal-Document-Layout.md) — §5.1–5.2, §5.4, §5.5.12 — formal document presentation and Standards Pageworks.
- [E02 (v1.1.1)](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/E_Documents-and-Print/E02_Versioning-and-Draft-Marking.md) — §5.1–5.3 — version, revision history, and draft notice.
- [E05 (v2.2.2)](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/E_Documents-and-Print/E05_Document-Body-Elements.md) — §5.1, §5.2.3, §5.4, §5.8 — body authoring and export controls.

This Markdown working copy is not a verified formal document export. Before formal distribution, use [Standards Pageworks](https://github.com/Irvantri-Standards/standards-pageworks), applying E01, E02, E05, and their applicable visual foundations. Transfer metadata into the cover and running header/footer, use automatic heading and table numbering, and verify the rendered output. Do not claim formal conformance from this source alone. External offering registration and licensing decisions remain subject to the owner.

## 1 Introduction

### Purpose

This document explains the Standards Array Framework (SAF): its vocabulary, structural model, semantic relationships, and principles of derivation and validation.

It guides readers in describing and interpreting structured two-dimensional arrays consistently across different platforms. It identifies the essential rules that preserve SAF’s meaning while leaving platform-specific representation and implementation to supporting specifications, profiles, or applications.

An SAF array is a structured two-dimensional array whose rows and columns have declared semantic roles. Header and Condition provide context, and Nucleus holds the source data within the array. An array may additionally include Global for column-level derivations, Total for row-level derivations, or both. When both are present, their intersection is Yield, the declared terminal result.

SAF provides a shared vocabulary and rules for describing these regions, their relationships, and any derivations they contain.

### Scope and Three Layers

SAF addresses region meanings and relationships. It does not prescribe a software environment, storage mechanism, programming language, user interface, or metadata serialization format. Its notation addresses regions, not individual cells or sub-ranges.

SAF separates three concerns while binding semantic roles to a declared logical layout:

Table: SAF layers

| Layer | Question | Concern |
| :---- | :---- | :---- |
| Structural | Where is it? | Regions and their geometry |
| Semantic | What does it mean? | Roles, Field identities, types, and units |
| Computational | How is it produced and verified? | Derivations, policies, profiles, and validation |

### How to Read This Guidance

Definitions establish the meaning of SAF terms and regions. Rules establish the relationships and constraints that an array must preserve to be described as an SAF array.

MUST and MUST NOT identify essential requirements of the framework. SHOULD identifies a recommended practice, and MAY identifies a permitted option.

Examples illustrate the framework. Their labels, operations, and presentation choices are not universal requirements unless explicitly stated.

### Design Principles
- Simplicity: the Full form uses three row regions and three column regions; other forms omit optional derived regions.
- Explicitness: meaning and derivation are declared rather than inferred from appearance or observed values.
- Determinism: equivalent declarations, interpreted under the same execution policies, yield equivalent results.
- Semantic meaning: interpretation takes precedence over storage type.
- Extensibility: profiles and contracts accommodate specialized domains while preserving essential framework rules.
- Platform neutrality: the semantic model is independent of a particular platform.
- Validatability: structure and declared derivations can be checked independently.

### Context Source and Optional Derivation

Every SAF array provides context through Header and Condition and holds source data in Nucleus.

Depending on its declared form, an array may also provide column-level derivations through Global, row-level derivations through Total, or both.

The Full form supports the complete conceptual progression:

Context → Source → Derivation → Result

In this form, Yield provides the declared terminal result. Global-only and Total-only forms terminate in their respective derived regions. The Source-only form provides context and source data without internal derivation.

These forms describe different structural needs. They are not maturity levels, and an array need not progress from one form to another. The progression is conceptual, not a required execution order.

### Platform Representation

An SAF array may be represented in a spreadsheet, database, JSON document, program, API, or report. The declared logical regions retain their meaning even when the host stores metadata and derived results separately from source records.

Platform neutrality does not require every host to store a physical bottom row or rightmost column. The representation must make the logical mapping clear enough to interpret the selected form and its declarations.

## 2 Vocabulary at a Glance

Table: SAF vocabulary and region codes

| Term | Code | Meaning |
| :---- | :---- | :---- |
| Array | — | The complete declared two-dimensional SAF structure |
| Header | h | Exactly one top-most logical row providing context and labels |
| Detail | d | All rows below Header, excluding Global where present; may contain zero rows |
| Global | g | Optional bottom-most row containing column-level result positions |
| Condition | c | Exactly one left-most column providing context and attribution |
| Field | f | All columns right of Condition, excluding Total where present |
| Total | t | Optional right-most column containing row-level result positions |
| Root | r | Detail together with Global where present |
| Stem | s | Field together with Total where present |
| Anchor | a | Header ∩ Condition |
| Body | b | Root ∩ Stem |
| Nucleus | n | Detail ∩ Field; the source-data region within the array |
| Yield | y | Global ∩ Total; present only in the Full form |

An Array Form declares which optional derived regions are present: Full, Global-only, Total-only, or Source-only.

A Derivation Specification describes how a derived value is produced. A Derivation Contract applies that specification to a particular derived region or output position.

A Yield Mode identifies the input arrangement and purpose of a Yield derivation.

A SAF Profile provides reusable rules and defaults for a particular class of arrays.

A Field Identifier is a stable, array-local reference used by derivation contracts. A Display Label is the reader-facing text held in Header.

## 3 Structure

### Primary Regions

Header is exactly one logical row. It provides contextual and descriptive information, including Field labels and the values at Anchor and the Total heading where Total is present. Header content is established externally rather than derived from Nucleus. Additional titles, grouped headings, notes, or decorative rows may appear outside the logical SAF array as part of its presentation.

Detail contains the rows below Header, excluding Global where present. Detail rows normally represent individual records, observations, transactions, or measurements.

Global, where present, is the bottom-most row. Its Field positions hold column-level result positions associated with their respective Fields. Applicable results derive from declared Nucleus inputs, which MAY include other Fields; a position whose operation is NONE is not applicable. Its Condition position holds the Global label; its Total position, in the Full form, is Yield.

Condition is the single left-most column. It provides contextual, identifying, qualifying, or classificatory information for the corresponding Detail rows. Condition is established externally rather than derived from Nucleus.

Field comprises the columns right of Condition, excluding Total where present. Each Field has a stable identifier, a display label in Header, and a semantic type. Fields may contain numeric measurements, categories, dates, identifiers, or other attributes.

Total, where present, is the right-most column. Its Detail positions hold row-level result positions. Applicable results derive from declared Nucleus inputs within the respective row; a position whose operation is NONE is not applicable. Its Header position holds the Total label; its Global position, in the Full form, is Yield.

### Geometry and Intersections

The Full form has the following intersections:

Table: Full-form region intersections

| Row region | Condition | Field | Total |
| :---- | :---- | :---- | :---- |
| Header | Anchor | Field labels | Total label |
| Detail | Conditions | Nucleus | Row derivations |
| Global | Global label | Column derivations | Yield |

Anchor MAY hold an identifier, title, key, or classification. SAF does not require a universal Anchor value; a profile MAY define one.

Nucleus is the source of derivation within the array. This does not imply ultimate provenance: its values may come from a database, API, sensor, document, process, or another SAF array.

The labels “Total” at h.t and “Global” at g.c are conventions where those regions exist. An array MAY declare different display labels without changing the regions’ roles.

## 4 Array Forms and Minimum Structure

Every SAF array contains exactly one Header row, exactly one Condition column, one or more Field columns, and a Detail region containing zero or more rows.

Global and Total are optional. Their presence determines the array’s form:

Table: Declared array forms and minimum dimensions

| Form | Global row | Total column | Yield | Minimum rows × columns |
| :---- | :---- | :---- | :---- | :---- |
| Full | Present | Present | Present | 2 × 3 |
| Global-only | Present | Absent | Absent | 2 × 2 |
| Total-only | Absent | Present | Absent | 1 × 3 |
| Source-only | Absent | Absent | Absent | 1 × 2 |

The array’s form MUST be declared. Its structure MUST agree with that declaration. Where present, Global occupies the bottom-most row and Total occupies the right-most column. Yield exists only at their intersection in the Full form.

Derivation requirements apply to the derived regions present in the selected form. A Source-only array has no internal derivation requirement. Its Nucleus may contain values obtained or calculated elsewhere.

### Region Presence and Empty Regions

A region may be present but empty. An array with zero Detail rows still has Detail and Nucleus regions, both containing no cells. Its Field definitions and applicable derivation declarations remain in place.

A region omitted by the declared array form is absent. A derivation MUST NOT reference an absent region as an input. Absence MUST NOT be interpreted as zero, an empty value, or a not-applicable cell.

Every derivation MUST define, directly or through a profile, its result when no eligible inputs remain. This may occur because there are no Detail rows, eligibility excludes all inputs, or an empty-cell policy skips all inputs. An empty input set is distinct from an input set containing empty cells. SAF prescribes no universal result for an empty input set.

### Composite Regions

Root \= Detail ∪ Global, where Global is present; otherwise Detail.

Stem \= Field ∪ Total, where Total is present; otherwise Field.

Body \= Root ∩ Stem. Anchor \= Header ∩ Condition. Nucleus \= Detail ∩ Field.

Body contains Nucleus and any applicable derived intersections. Body and Nucleus have distinct definitions, although their cell coverage can coincide. In a Source-only array, Body and Nucleus cover the same cells.

## 5 Notation and Field Identity

### Array Names and Region References

An array name uses lowercase letters only: at least one character, without digits, spaces, punctuation, or underscores. Its syntax is \[a-z\]+. Examples include plan, cargo, invoice, and inventory.

A region is referenced as array.region using its lowercase code:

plan.h plan.d plan.g plan.c plan.f plan.t

plan.r plan.s plan.a plan.b plan.n plan.y

These references are valid only where the named region exists in the declared form.

### Intersection Notation

An intersection is referenced as array.row.column. The row code h, d, or g precedes the column code c, f, or t. Composite codes r, s, b and named-intersection codes a, n, y MUST NOT be combined in this form.

plan.h.c plan.h.f plan.h.t

plan.d.c plan.d.f plan.d.t

plan.g.c plan.g.f plan.g.t

Where a named region exists, its dedicated notation is preferred. The named form expresses semantic identity; the intersection form expresses construction: plan.a \= plan.h.c, plan.n \= plan.d.f, and plan.y \= plan.g.t where Yield exists.

SAF notation names regions only. Individual cells and sub-ranges are addressed by the host platform or supporting representation.

### Field Identifiers and Display Labels

Each Field MUST have a stable identifier that is unique within its array. Derivation contracts reference Fields by identifier.

Each Field also has a display label held in Header. The label communicates the Field’s meaning to readers and MAY change without changing the Field’s identity.

Display labels SHOULD be distinct within an array to avoid ambiguity for readers. They are not used to resolve derivation references. An identifier MUST NOT be reassigned to a different Field while declarations still reference its previous meaning.

The array-name syntax above applies to array names; it does not establish a separate syntax for Field identifiers. A supporting specification or profile may define how identifiers are represented and matched.

## 6 Data Flow and Dependencies

### Dependency Rules

Within an SAF array, derivation flows from Nucleus to Global and Total, where present, and from declared inputs to Yield in the Full form. Header and Condition provide interpretation and context.
- D1. Applicable Global results derive from Nucleus. Each Global derivation identifies its input Fields; cross-field inputs are permitted when declared. A position with operation NONE is not applicable and has no derivation.
- D2. Applicable Total results derive from Nucleus through the declared row-level contract. A position with operation NONE is not applicable and has no derivation.
- D3. Global and Total MUST NOT depend on each other or on Yield, whether explicitly or implicitly.
- D4. Yield depends only on the inputs declared for its selected mode. No derivation within the same array depends on Yield.
- D5. A derivation relative to a derived region, such as a row’s share of a column’s Global, MUST be expressed in a second SAF array whose Nucleus is populated from the first.

These rules apply to the regions present in the declared form. Source-only arrays have no internal derivation path.

### Context and Eligibility

Condition provides row context. Additional contextual attributes MAY be represented as Fields. A contextual Field need not participate in an arithmetic calculation, and its Global operation MAY be NONE where Global is present.

Eligibility rules MAY reference Condition and explicitly declared Nucleus Fields. Placement in Condition or Field MUST be declared consistently with the attribute’s intended role. Context affects which values participate and how they are interpreted; it does not permit undeclared numerical inputs.

### Dependency Scope Across Arrays

Yield is terminal within its own array. Its value MAY become source data in another SAF array. The same applies to other values transferred as declared source data between arrays.

When arrays are linked, their combined dependency graph MUST remain acyclic. A derived value MUST NOT feed back, directly or through other arrays, into any source on which it depends.

For example, one array may calculate an invoice amount and a second may use that amount to calculate each item’s share. The second array must not feed a result back into the source calculation on which that share depends.

## 7 Derivation

### Derivation Specification

A Derivation Specification describes how a derived value is produced. Its properties are standardized conceptually; their serialization is not prescribed here.

Table: Derivation specification properties

| Property | Meaning |
| :---- | :---- |
| scope | What the derivation runs over, such as rows, a selected region, or Nucleus |
| inputs | The declared source Fields or regions it reads |
| transformation | An optional expression applied to inputs before reduction |
| operation | A declared reduction or explicit expression |
| eligibility | Which source contributions participate |
| empty\_policy | How empty input cells are treated |
| error\_policy | How derivation errors and exceptional values are handled |
| output\_type | The semantic type of the result |

Fields not declared as inputs are never implicitly included. Applicable units, empty-input behavior, and execution policies are supplied by declarations or profiles.

### Global Derivation Contract

Global provides one result position per Field. Each applicable result summarizes eligible Nucleus data across Detail rows and remains associated with its corresponding Field. Column-level describes the placement and association of the output, not a restriction to inputs from that Field alone.

A Global derivation MAY read multiple Nucleus Fields. Every input Field MUST be declared or supplied by a profile; association with an output Field does not restrict the derivation to that Field’s source values.

For example, the Global value for Rate may be a quantity-weighted average: SUM(Quantity × Rate) / SUM(Quantity). This derivation declares Quantity and Rate as inputs and applies the same eligibility rule to both sums.

In functional notation:

Global\[j\] \= γⱼ(Nucleus\[·, Iⱼ\])

Here Iⱼ is the declared set of input Fields for the result associated with Field j. The dot denotes the eligible Detail rows.

Each Field has its own Global Derivation Contract. A Field MAY declare operation NONE where no meaningful column-level result is intended; its Global cell is then explicitly not applicable. Global derivations MUST NOT depend on Total or Yield.

### Total Derivation Contract

Total provides one result position per Detail row. Where the applicable operation is not NONE, that position holds a value derived from its declared Nucleus inputs:

Total\[i\] \= τᵢ(Nucleus\[i, ·\])

The dot denotes the declared input Fields in that row.

The Total Derivation Contract is declared once per array and applies uniformly to every Detail row. Individual rows MAY declare an override where explicitly stated; an override replaces the array-level contract for that row only and must preserve essential framework rules.

A Total derivation is a declared row-level reduction or expression. It is a sum only when declared so. It MAY use one Field, several Fields, a declared subset, or transformed values. Examples include SUM(amount) and quantity × rate.

The array-level Total contract MAY declare operation NONE, and an explicitly declared row override MAY also select NONE. In either case, the affected Total position is not applicable rather than empty, zero, or a derivation error. NONE does not remove the Total column or the affected Detail row from the declared structure.

### Aggregation and Other Operations

Aggregation is one category of derivation. Operations include SUM, AVG, MIN, MAX, COUNT, MEDIAN, and other explicitly defined operations. NONE declares that no derived result is intended for a Global or Total position. NONE MAY be assigned to those positions as specified by their contracts; it MUST NOT be assigned to Yield.

SAF does not infer an operation from storage type. A numeric Field may represent a quantity, rate, percentage, identifier, coordinate, or code. Every operation MUST be declared or inherited from a profile.

### Determinism and Reproducibility

SAF makes structural roles and derivation intentions explicit. Reproducing a computation across platforms also requires agreement on the operations and execution policies used.

Where these choices can affect results, declarations or profiles MUST specify numerical precision, rounding, relevant evaluation order, treatment of exceptional values, and behavior when no eligible inputs remain.

Implementations using the same effective declarations and execution policies are expected to produce equivalent results under the declared comparison rules.

Platform neutrality means that SAF’s semantic model is independent of a particular platform. It does not imply that unspecified platform defaults produce identical results.

## 8 Yield

Yield is the declared terminal result of a Full array. It is distinct from Global and Total and is not necessarily their sum. Every Full array MUST declare an applicable Yield Derivation and Yield Mode, explicitly or through a profile. Operation NONE MUST NOT be assigned to Yield. Yield's resulting value state is governed by its declared derivation and execution policies. An empty, unavailable, or derivation-error result is not equivalent to declaring operation NONE.

Table: Yield modes and inputs

| Mode | Input regions | Meaning |
| :---- | :---- | :---- |
| Nucleus-wide | Nucleus | Derives the result from source data as a whole |
| Global–Total | Global, Total, or both | Uses declared selections or summaries of the directional derivations |
| Consolidation | Global and Total | Reconciles declared summaries expected to describe the same quantity |

The name Global–Total identifies a mode for using directional derivations; it does not require both regions to be inputs. Its declared inputs MAY be Global alone, Total alone, or both.

Nucleus-wide is the default mode, not a default operation. SAF prescribes no universal Nucleus-wide function. A Full array whose Yield Derivation is neither declared nor supplied by a profile does not meet the framework’s requirements.

### Yield Inputs

A Yield derivation MUST identify its input regions and explain how their values produce the terminal result. Naming Global or Total as an input identifies a region; it does not automatically sum or otherwise combine that region’s values.

Yield may sum all Detail-row Total values, select a particular Field’s Global value, or compare two explicitly defined summaries. Region inputs to numerical operations exclude contextual labels and Yield itself.

Arithmetic comparisons and combinations require compatible input types and units. Any selection, transformation, or reduction needed to obtain those inputs MUST be declared or supplied by a profile.

For example, a declared difference requires two specified, compatible quantities. The expression “Global − Total” alone does not identify which values to compare or how regional values become those quantities.

### Consolidation

In Consolidation mode, the declaration or profile MUST explain the comparison, the applicable tolerance, what Yield contains when the compared results agree, and what happens when they disagree.

Consolidation may return an agreed amount, a difference, a status, or another explicitly defined result. An implementation MUST NOT choose the consolidation method itself. A method name such as RECONCILE is sufficient only when its behavior is defined by the applicable declaration or profile.

## 9 Values and Types

### Semantic Types and Units

Each Field declares a semantic type, such as quantity, rate, percentage, category, or identifier. Semantic meaning takes precedence over storage type. Profiles MAY define semantic types and their permitted operations.

Fields and derived results MUST declare units where units affect interpretation or the validity of an operation. Units may be declared directly or supplied by a profile.

Addition, subtraction, and comparisons require compatible quantities and units. Any necessary conversion MUST be explicit. Multiplication and division may combine different units; the resulting unit MUST be consistent with the declared expression.

A semantic type such as quantity or rate does not, by itself, establish unit compatibility.

### Value States

A conforming interpretation distinguishes at least these states:

Table: Value states

| State | Meaning |
| :---- | :---- |
| Populated | A value is present |
| Empty | The cell is present and intentionally holds nothing |
| Null | Platform-level absence; a profile MAY treat it as empty |
| Invalid | The supplied value does not satisfy applicable requirements |
| Unavailable | A value is meaningful and expected but cannot currently be obtained or determined |
| Derivation error | A declared computation has failed |
| Not applicable | No value or derivation is intended for the position |

A Field whose Global operation is NONE has a not-applicable Global value. A Total position governed by operation NONE is likewise not applicable. Not applicable and unavailable are distinct from empty, zero, and derivation error.

A display symbol such as a dash does not establish a value state by itself; its meaning MUST be documented. A region absent from the declared form is a structural absence, not a cell value state.

### Empty Cells and Empty Input Sets

Empty cells are explicit, never implied by absence. Every derivation declares an empty-cell policy, directly or through an applicable array declaration, Field declaration, or profile.

Table: Empty-cell policies

| Policy | Effect of an empty input cell |
| :---- | :---- |
| skip | Exclude it from the operation |
| zero | Treat it as zero |
| propagate | Make the derived result empty |
| error | Fail with a derivation error |

For SUM(10, empty, 20), skip and zero give 30, propagate gives empty, and error gives a derivation error. For operations such as AVG and MIN, skip and zero can produce different results. COUNT requires an explicit definition of what it counts.

If no eligible inputs remain, the declared empty-input behavior applies. For example, a profile could define SUM over no inputs as zero and AVG over no inputs as unavailable. These are profile choices, not universal SAF defaults.

Mixed types, division by zero, overflow, invalid operations, and exceptional value states are governed by the declared error policy or applicable profile.

### Exactness and Tolerance

Reconciliation and validation comparisons are exact by default. An array MAY declare an absolute or relative tolerance to accommodate numerical representation. For example, an absolute tolerance of 0.005 permits a difference no greater than 0.005 in the applicable unit.

A relative tolerance requires a declared comparison rule, including its reference scale and treatment of values near zero. The guidance does not select a universal relative comparison formula.

A tolerance applies only to comparisons. It never alters stored or derived values. Rounding, if required, is a separate execution policy.

## 10 Profiles and Overrides

A SAF Profile provides reusable rules and defaults for a particular class of arrays. It may define semantic types, permitted operations, derivation methods, eligibility rules, and policies for empty values and errors.

Profiles and declarations MUST preserve SAF’s defining structure, region meanings, and dependency rules. They may specialize choices that the framework leaves open.

For configurable choices, more specific declarations take precedence in this order:

1\. Field, Row, or Yield override

2\. Array declaration

3\. SAF Profile

4\. Framework default, where one is explicitly provided

An override applies only to its declared scope. It MUST NOT alter an essential framework requirement. A profile or supporting specification explains how overlapping configurable policies are resolved.

### Additive Profile Illustration

An additive profile may define Global as SUM over declared Fields, Total as SUM of those Fields within each eligible row, and Yield as a declared reconciliation of the two overall summaries. It also specifies compatible units, eligibility, empty and error policies, and execution behavior.

### Cross Foot Consistency

When Global and Total provide two additive summaries of the same source contributions, their comparable overall results MUST agree, exactly or within the declared tolerance.

The check MUST identify which Global Field results and Detail-row Total results are compared, and how each selected set is reduced or transformed into its overall result. These selections and operations MUST be declared directly or supplied by a profile; the check MUST NOT assume that every Global result is additive or that not-applicable positions contribute a numerical value.

This check applies when both derivation paths use the same eligible Nucleus cells, compatible units, equivalent transformations, and consistent policies for empty values and errors. A valid override that changes the contributions, transformations, or policies of either derivation path does not violate SAF solely because it makes additive cross-foot comparison inapplicable. Where the conditions for comparison remain satisfied, cross-foot consistency MUST be preserved.

For example, if Global includes all records but Total excludes some records through an eligibility rule, the two paths summarize different contributions. Equality is therefore not required by this check.

For example, a profile may compare the sum of explicitly selected additive Global amounts with the sum of the corresponding Detail-row Total amounts. A Global rate or a Global position with operation NONE is not automatically included in that comparison.

Cross-foot agreement verifies consistency between the two derivation paths. It does not, by itself, establish that the source data or declared operations are correct.

The check is relevant to a Full array only where the declarations establish the required additive relationship. A Full form does not itself imply additivity or require Consolidation mode.

## 11 Validation and Invariants

### Invariants
- I1. Structural partition: rows partition into Header, Detail, and Global where present; columns partition into Condition, Field, and Total where present. Detail may be empty.
- I2. Nucleus: Nucleus \= Detail ∩ Field.
- I3. Yield: Yield \= Global ∩ Total and exists only in the Full form.
- I4. Global direction: Applicable Global results summarize declared Nucleus inputs across Detail rows; operation NONE marks a position not applicable.
- I5. Total direction: Applicable Total results derive from declared Nucleus inputs within their respective Detail rows; operation NONE marks a position not applicable.
- I6. Yield termination: Yield is terminal within its own array.
- I7. Explicit derivation: applicable derived semantics MUST be declared or inherited from a deterministic profile.
- I8. No inference from storage type: mathematical semantics MUST NOT be inferred from storage type or observed values.
- I9. Acyclicity: dependency rules D1–D5 and the requirements for linked arrays hold.
- I10. Platform independence: SAF region meanings do not change with the host platform.

### Validation Scope

Validation assesses an array against SAF’s essential rules and its applicable declarations and profiles.

A validation report SHOULD identify the checks performed, the declarations and profiles used, and any checks that could not be completed. Passing a limited set of checks MUST NOT be presented as passing checks that were not performed.

Structural validation establishes that regions are correctly organized. Derivation validation assesses whether declared computations and dependencies are followed. Metadata validation assesses whether the declarations needed to interpret and evaluate the array are present and consistent.

Table: Validation scopes

| Scope | Checks within this scope |
| :---- | :---- |
| Structural | Declared form, region presence and placement, one Header row and Condition column, Field count, and stable unique Field identifiers |
| Region | Intersections, composite identities, and invariants I1–I3 |
| Derivation | Applicable contracts, Yield mode, dependencies, cross-foot check where applicable, and declared comparison rules |
| Metadata | Required declarations, recognized operations and profiles, input references, compatible types and units, policies, and overrides |

Successful validation does not, by itself, establish that source data is accurate or that the chosen calculations are suitable for the intended purpose.

## 12 Worked Examples

### Source Only Inventory

The array inventory uses the Source-only form.

Table: Source-only inventory example

| Inventory Item | Category | Quantity (items) |
| :---- | :---- | ----: |
| Widget | Component | 10 |
| Gadget | Assembly | 6 |
| Bolt | Fastener | 100 |

“Inventory Item” occupies Anchor. The item names form the Detail portion of Condition.

The Fields have stable identifiers category and quantity, with display labels “Category” and “Quantity.” Quantity is expressed in items.

Nucleus contains the category and quantity values. Category illustrates that a Field may hold contextual, nonnumeric data.

Global, Total, and Yield are absent. No internal derivations are required. Body and Nucleus cover the same cells in this form.

The array remains an SAF array because its structure and semantic roles are declared, even though it provides no summary calculations.

Table: Inventory region references

| Region | Reference | Content |
| :---- | :---- | :---- |
| Anchor | inventory.a | Inventory Item |
| Header Field intersection | inventory.h.f | Category and Quantity labels |
| Detail Condition intersection | inventory.d.c | Widget, Gadget, Bolt |
| Nucleus | inventory.n | Three category values and three quantity values |
| Body | inventory.b | Same cell coverage as inventory.n |

To represent an empty inventory, retain Header and the Field definitions and use zero Detail rows. Nucleus is then empty; no artificial record is needed.

### Full Invoice

The array invoice uses the Full form. Quantity counts individual items, and Rate is expressed in USD per item.

Table: Full invoice example

| Invoice Item | Quantity (items) | Rate (USD/item) | Total (USD) |
| :---- | ----: | ----: | ----: |
| Widget | 10 | 5.00 | 50.00 |
| Gadget | 6 | 12.50 | 75.00 |
| Bolt | 100 | 0.25 | 25.00 |
| Global | 116 | — | 150.00 |

The Field identifiers are quantity and rate; their Header display labels are “Quantity” and “Rate.” The declared derivations are:
- Global for quantity: SUM of eligible quantities, expressed in items.
- Global for rate: NONE. The dash displays the explicitly declared not-applicable state.
- Total for each Detail row: quantity × rate, expressed in USD.
- Yield: SUM of the Detail-row Total values, expressed in USD.

All Detail rows are eligible. This example uses exact decimal arithmetic without intermediate rounding.

The Global quantity of 116 means 116 individual items across the three product categories. It does not imply that the products are interchangeable.

Yield uses Global–Total mode and reads only the Detail-row Total values. It is USD 150.00. The additive cross-foot check does not apply: Global summarizes item quantities, whereas Total contains monetary amounts.

Table: Invoice region references

| Region | Reference | Content |
| :---- | :---- | :---- |
| Anchor | invoice.a | Invoice Item |
| Nucleus | invoice.n | Six Quantity and Rate source values |
| Column derivations | invoice.g.f | 116 items; not applicable for Rate |
| Row derivations | invoice.d.t | USD 50.00, USD 75.00, and USD 25.00 |
| Yield | invoice.y | USD 150.00 |

A row’s share of the invoice, such as Widget’s 50/150, is relative to a derived result. Under D5, that calculation belongs in a second SAF array populated from the first.

The declarations above explain the example; production profiles or applications also specify applicable error, empty-cell, and empty-input behavior. No particular metadata serialization is prescribed by this guidance.

## 13 Additional Worked Examples

### 13.1 Additive quarterly quantities

The early formal core and Draft 0.1 use the following Full array, named qty, to demonstrate a valid cross-foot. The Fields qone, qtwo and qthree are declared quantities in the same unit; all eligible values contribute to both directions. All Global and Total operations are SUM.

Table: Additive quarterly quantity example (all numeric columns use the same declared quantity unit)

| Product | Q1 | Q2 | Q3 | Total |
| :---- | ----: | ----: | ----: | ----: |
| A | 10 | 20 | 30 | 60 |
| B | 5 | 15 | 25 | 45 |
| C | 8 | 12 | 20 | 40 |
| Global | 23 | 47 | 75 | 145 |

Nucleus-wide SUM gives 145\. Global–Total SUM over either the three Global Field results or the three Detail Total results also gives 145\. For Consolidation, declare A \= 23 \+ 47 \+ 75 and B \= 60 \+ 45 \+ 40; compare exactly and return A on agreement, or a declared derivation error on disagreement. These are alternative declared modes, not simultaneous mandatory calculations. An unweighted average of group averages is not a general substitute for the average of the underlying values. A decomposable statistic may be computed via directional summaries only if the declared summaries are sufficient for that statistic.

### 13.2 Cargo draft-survey matrix

A Full array named cargo tracks initial and final tonnage for two holds. The Field identifiers are initial and final, both in tonnes. Global for each Field is SUM of that Field; Total is final − initial within each row. Yield uses Global–Total mode with SUM of Detail Total values.

Table: Cargo draft-survey example

| Hold ID | Initial draft tonnage (t) | Final draft tonnage (t) | Net cargo weight (t) |
| :---- | ----: | ----: | ----: |
| Hold 1 | 4,500 | 12,300 | 7,800 |
| Hold 2 | 4,200 | 12,000 | 7,800 |
| Vessel Total | 8,700 | 24,300 | 15,600 |

The Global label and Total heading are display labels, not new regions. A separate declared reconciliation may compare 24,300 − 8,700 with 7,800 \+ 7,800, both equal to 15,600 t. Summing both Global tonnages would not produce the same quantity as the Total values. The general additive cross-foot rule must not be applied indiscriminately; this is a domain-specific reconciliation of explicitly selected and transformed values. These figures are illustrative, not a method for conducting an actual vessel draft survey.

## 14 Supporting Implementation Guidance (Informative)

The core in Sections 1–12 is platform-neutral. This section consolidates the implementation proposals from the conceptual Version 1.1 addenda and the v0.2 declaration example. These are examples of supporting specifications and profiles, not new core mandates. Implementers must resolve all applicable declarations and policies before claiming conformance.

### 14.1 Spreadsheet implementation: LET and LAMBDA

A spreadsheet can bind Context, Nucleus, derived outputs and assembly separately. The following illustrative modern Excel expression uses the three-hold dataset from the Version 1.1 spreadsheet addendum. It assumes a locale using commas for function arguments, commas for array columns, and semicolons for array rows.

```excel
=LET(
  anchor,"Cargo Hold",
  header_fields,{"Initial Tonnage","Loaded Tonnage"},
  header_total,"Variance",
  detail_conditions,{"Hold 1";"Hold 2";"Hold 3"},
  nucleus,{5000,5200;4800,5100;5100,5150},
  global_row,BYCOL(nucleus,LAMBDA(colvals,SUM(colvals))),
  total_col,BYROW(nucleus,LAMBDA(rowvals,INDEX(rowvals,1,2)-INDEX(rowvals,1,1))),
  yield_val,SUM(total_col),
  header_row,HSTACK(anchor,header_fields,header_total),
  detail_rows,HSTACK(detail_conditions,nucleus,total_col),
  global_row_full,HSTACK("Global",global_row,yield_val),
  VSTACK(header_row,detail_rows,global_row_full)
)
```

The Global values are 14,900 and 15,450 tonnes; row variances are 200, 300 and 50 tonnes; Yield is 550 tonnes. BYCOL is suitable for this single-Field Global example, not a restriction on Global contracts. Multi-Field Global derivations require expressions with access to all declared Fields. The formula demonstrates assembly and dependency direction; production use must also implement type, eligibility, empty-input, and error policies. Formula syntax was editorially adapted from the source and has not been executed in Excel.

### 14.2 Declaration and serialization example

SAF standardizes conceptual metadata, not its serialization. JSON, YAML or another supporting representation may encode the same contract. The Version 1.1 JSON Schema proposal described a Yield object with mode, operation and short\_circuit\_policy; it is an incomplete schema fragment, not a universal SAF requirement. A supporting schema needs to validate the array form, Field identifiers, applicable contracts, policies, and declared inputs in addition to Yield. The following illustrative JSON instance adapts the invoice example. Property names and values are proposed representation choices, not a published schema.

```json
{
  "array": "invoice",
  "form": "full",
  "eligibility": "all detail rows",
  "empty_policy": "error",
  "empty_input": "error",
  "error_policy": "strict",
  "numeric_execution": "exact decimal, no intermediate rounding",
  "tolerance": {"kind": "exact"},
  "fields": [
    {"id": "quantity", "label": "Quantity", "type": "quantity", "unit": "item",
     "global": {"inputs": ["quantity"], "operation": "SUM", "output_type": "quantity", "unit": "item"}},
    {"id": "rate", "label": "Rate", "type": "rate", "unit": "USD/item",
     "global": {"operation": "NONE"}}
  ],
  "total": {"scope": "detail row", "inputs": ["quantity", "rate"],
    "operation": "EXPRESSION", "expression": "quantity * rate",
    "output_type": "amount", "unit": "USD"},
  "yield": {"mode": "global-total", "derivation": {
    "scope": "detail rows", "inputs": ["d.t"], "operation": "SUM",
    "output_type": "amount", "unit": "USD"}}
}
```

The choice to error on empty inputs in this illustrative instance is a profile choice. A machine-readable specification must define expression grammar, input references, inheritance, types, error outcomes, and validation rather than relying on human-readable strings alone. A future normative serialization can be issued as a separate supporting specification without changing the SAF core.

### 14.3 Optional error handling profiles

The Version 1.1 short-circuit addendum describes three candidate error-handling policies. A supporting profile may standardize these or define other deterministic behavior. The latest core requires explicit or inherited policies and does not establish strict as a universal default.

Table: Candidate error policies

| Candidate policy | Behavior |
| :---- | :---- |
| strict | Stop processing on the declared error condition; return the specified error outcome. Define error selection or evaluation order where this matters. |
| propagate | Continue evaluating as declared, but return a result state indicating the detected error. Define precedence if multiple states occur. |
| skip | Exclude inputs in specified error states from the eligible set; apply the declared empty-input behavior if nothing remains. |

These policies govern errors, not empty cells. Empty, null, unavailable, invalid, not applicable and derivation error remain distinct unless a declared profile defines a permitted mapping.

### 14.4 Reconciliation algorithm

For a declared Consolidation mode, let A and B be explicitly selected, transformed and reduced compatible quantities from Global and Total. With a declared absolute tolerance ε ≥ 0, compare \|A − B\| ≤ ε; return the declared agreed value or status on success and the declared mismatch outcome on failure. With exact comparison, require A \= B. A relative tolerance needs its own reference scale and near-zero rule. This procedure does not presume that all Global values can be summed, nor that all Total positions are applicable. See Sections 8–10.

### 14.5 Practical validation checklist

Resolve the effective form, profile and overrides. Confirm the region partition, Header and Condition, stable Field identifiers, and expected presence or absence of Global, Total and Yield. Confirm explicit semantic types, applicable units, metadata and policy declarations. Resolve all inputs and ensure D1–D5 and cross-array acyclicity. Recompute applicable derivations under the declared execution policies; verify value states and comparison rules. Check reconciliation or additive cross-foot only where applicable. Report failures, checks not performed, and source-data or suitability limitations. These steps consolidate useful validation guidance from the earlier formal core without imposing obsolete restrictions.

## 15 Consolidation Decisions and Open Specification Items

### 15.1 Editorial resolution record

This consolidated draft preserves the November 2026 Draft 0.3 as the core baseline. The label Version 1.1 in an earlier conceptual file is a separate version sequence; it is not taken to supersede the later formal guidance. The following table retains the earlier editorial resolutions for owner review and incorporates the [owner-accepted T01 and T02 draft decisions](https://github.com/Irvantri-Standards/standards-array-framework/issues/20#issuecomment-7726689885). These decisions do not constitute formal technical approval of the specification.

Table: Consolidation decisions

| Topic | Consolidated interpretation |
| :---- | :---- |
| Minimum structure | Four declared forms, including Source-only. Detail may be empty. Earlier nonempty minimum and prohibition on omitting both derived regions are superseded. |
| Field identity | Stable unique identifiers resolve contracts. Human-readable labels should be distinct but may change. |
| Global | Output is associated with a Field; inputs may include multiple declared Nucleus Fields. NONE is permitted. |
| Total | One array-level row contract with explicit row overrides, including NONE. Inputs remain within the corresponding Detail row. |
| Yield | Nucleus-wide, Global–Total, or Consolidation. Global–Total may read one or both derived regions. Default mode does not imply a default function. Every Full array requires an applicable Yield Derivation; NONE is prohibited for Yield (T01). Earlier Direct/Cascaded/Consolidated terms are historical. |
| Cross-foot and reconciliation | Compare declared compatible summaries of the same contributions where the relationship applies; do not sum unlike measures. Valid overrides may make cross-foot comparison inapplicable; where comparison conditions still hold, agreement remains mandatory (T02). |
| Empty values and errors | Explicit or inherited policies, including empty-input behavior. Earlier skip or strict defaults are not core defaults. |
| Tolerance | Exact comparison by default; declared tolerance only for comparisons. No universal floating-point tolerance. |
| Serialization | Core remains representation-neutral. JSON schema and spreadsheet formulas are informative supporting proposals. |
| Anchor and labels | Anchor may identify, title or classify; Global and Total display labels are conventions, not universally reserved strings. |

### 15.2 Open specification items

The earlier conceptual specification identified a semantic-type taxonomy, catalog of standard profiles, and standard error-policy/error-code catalog as not yet specified. These remain candidates for supporting specifications; the revised core deliberately leaves representation and domain-specific choices open. Additional owner decisions include a versioning and approval policy for the consolidated draft, a formal expression grammar and serialization contract if needed, and a conformance-test suite covering all four forms, empty inputs, cross-Field Global contracts, Total overrides, unit compatibility, and linked-array acyclicity. The separate [conformance-test catalog](docs/conformance-test-catalog.md) contains 50 informative candidate cases for v0.5.0 Draft. It does not establish an executed conformance suite or formal approval. No new universal profile or serialization standard is claimed here.

### 15.3 Source register

Historical source titles are retained here. Original Drive documents and their access links are maintained separately in the internal project archive.

**November 2026 Guidance Draft 0.3 — Global/Total Clarified**

Primary baseline for Sections 1–12: latest substantive revision, 2026-11-01.

**October 2026 Guidance Draft 0.3 (DOCX)**

Earlier Draft 0.3, 2026-10-18; retained through the revised baseline.

**Conceptual Specification v0.2**

Formal dependency model, invoice declarations, open specification items.

**Introduction and Conceptual Specification (Version 1.0)**

Conceptual exposition, structural algebra and terminology.

**Conceptual Specification Version 1.1 (Give me the new markdown document)**

Five implementation addenda, including spreadsheet syntax, JSON, error policies, draft survey and reconciliation.

**SAF (Claude), Draft 0.1**

Historical terminology, additive quarterly worked example and validation considerations.

**Formal Core Specification, Draft 0.2**

Historical formal specification and additive validation rules.

**Formal Guidance and Explanation, Draft 0.2**

Historical formal guidance, declarations, and region semantics.

## 16 Conclusion

SAF defines what an organized two-dimensional array means, not merely where its values are placed. Its structural, semantic and computational layers separate context, source, derivation and terminal result while permitting different array forms and platform representations. The core invariants, explicit contracts, declared execution policies and scoped validation together make the framework reproducible and extensible.

## Revision history

Table: Revision history

| Version | Date | Type | Summary of Changes | Approver |
| :--- | :--- | :--- | :--- | :--- |
| `v0.5.0` (draft) | `2026-12-15` | Pre-Release | Resolve T01 (Yield NONE prohibited) and T02 (conditional cross-foot applicability for valid overrides). Preserve four forms, D1–D5, I1–I10, and worked examples. | Pending |
| `v0.4.0` (draft) | `2026-12-15` | Pre-Release | Align draft metadata, references, table captions, unit and monetary display, and publication guidance with applicable Standards Design conventions. Preserve technical semantics. | Pending |
| Consolidated working draft (unversioned) | `2026-12-15` | Pre-Release | Consolidate eight historical source documents using Draft 0.3 as baseline. | Pending |
| Draft 0.3 (historical) | `2026-11-01` | Pre-Release | Clarify Global and Total derivation contracts; baseline of consolidation. | Not recorded in source |
