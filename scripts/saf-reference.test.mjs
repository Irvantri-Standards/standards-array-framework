#!/usr/bin/env node
/**
 * Dependency-free 50-case conformance-test runner for SAF-CORE v0.5.0 Draft (Issue #26).
 *
 * Maps every case ID in docs/conformance-test-catalog.md (SAF-S01..SAF-E06) to
 * explicit fixtures with independent expected values. Reports totals and exits
 * nonzero on any unexpected result, missing/duplicate case ID, or unexpected skip.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  FORMS,
  Rational,
  VALUE_STATES,
  compareQuantities,
  computeGeometry,
  derivationErrorCell,
  emptyCell,
  evaluateArray,
  invalidCell,
  notApplicableCell,
  nullCell,
  parseReference,
  populated,
  unavailableCell,
  validateArrayName,
  validateCrossArrayGraph,
} from './saf-reference.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

function makeQFull(overrides = {}) {
  return {
    name: 'q',
    form: 'full',
    emptyCellPolicy: 'error',
    emptyInputPolicy: 'unavailable',
    errorPolicy: 'strict',
    tolerance: { kind: 'exact' },
    fields: [
      { id: 'x', label: 'x', unit: 'item', global: { operation: 'SUM', inputs: ['x'], outputUnit: 'item' } },
      { id: 'y', label: 'y', unit: 'item', global: { operation: 'SUM', inputs: ['y'], outputUnit: 'item' } },
    ],
    total: { operation: 'SUM', inputs: ['x', 'y'], outputUnit: 'item' },
    yield: { mode: 'global-total', source: 'total', operation: 'SUM', outputUnit: 'item' },
    rows: [
      { label: 'Row 1', values: { x: 2, y: 3 } },
      { label: 'Row 2', values: { x: 4, y: 5 } },
    ],
    ...overrides,
  };
}

function assertReject(res, expectedCode, label) {
  assert.equal(res.ok, false, `${label}: expected REJECT`);
  assert.equal(res.status, 'REJECT', `${label}: expected status REJECT`);
  assert.equal(res.code, expectedCode, `${label}: expected rejection code ${expectedCode}, got ${res.code}`);
}

const CASES = [
  // Section 2 — Structure, notation and identity (10 cases)
  ['SAF-S01', 'Structure: Full minimum 2x3 with 0 Detail, 1 Field', () => {
    const res = evaluateArray({
      name: 'q', form: 'full', emptyInputPolicy: 'unavailable',
      fields: [{ id: 'x', label: 'x', unit: 'item', global: { operation: 'SUM', inputs: ['x'] } }],
      total: { operation: 'SUM', inputs: ['x'] },
      yield: { mode: 'nucleus-wide', operation: 'SUM', inputs: ['x'] },
      rows: [],
    });
    assert.equal(res.ok, true);
    assert.deepEqual([res.geometry.rows, res.geometry.cols], [2, 3]);
    assert.equal(res.geometry.nucleusCells, 0);
    assert.equal(res.geometry.hasGlobal, true);
    assert.equal(res.geometry.hasTotal, true);
    assert.equal(res.geometry.hasYield, true);
    assert.equal(res.yield.state, 'unavailable');
  }],
  ['SAF-S02', 'Structure: Global-only minimum 2x2 with 0 Detail, 1 Field', () => {
    const g = computeGeometry('global-only', 0, 1);
    assert.deepEqual([g.rows, g.cols], [2, 2]);
    assert.equal(g.hasGlobal, true);
    assert.equal(g.hasTotal, false);
    assert.equal(g.hasYield, false);
  }],
  ['SAF-S03', 'Structure: Total-only minimum 1x3 with 0 Detail, 1 Field', () => {
    const g = computeGeometry('total-only', 0, 1);
    assert.deepEqual([g.rows, g.cols], [1, 3]);
    assert.equal(g.hasGlobal, false);
    assert.equal(g.hasTotal, true);
    assert.equal(g.totalDetailCells, 0);
    assert.equal(g.hasYield, false);
  }],
  ['SAF-S04', 'Structure: Source-only minimum 1x2 with 0 Detail, 1 Field', () => {
    const res = evaluateArray({
      name: 'src', form: 'source-only',
      fields: [{ id: 'x', label: 'x', unit: 'item' }],
      rows: [],
    });
    assert.equal(res.ok, true);
    assert.deepEqual([res.geometry.rows, res.geometry.cols], [1, 2]);
    assert.equal(res.geometry.bodyCoincidesWithNucleus, true);
    assert.equal(res.geometry.bodyCells, 0);
    assert.equal(res.globals, null);
    assert.equal(res.totals, null);
    assert.equal(res.yield, null);
  }],
  ['SAF-S05', 'Structure: 36 geometry combinations across 4 forms x 3 Detail x 3 Field counts', () => {
    let count = 0;
    for (const form of FORMS) {
      for (const d of [0, 1, 3]) {
        for (const f of [1, 2, 4]) {
          const g = computeGeometry(form, d, f);
          const expectedRows = 1 + d + (g.hasGlobal ? 1 : 0);
          const expectedCols = 1 + f + (g.hasTotal ? 1 : 0);
          assert.equal(g.rows, expectedRows);
          assert.equal(g.cols, expectedCols);
          assert.equal(g.disjointPartitionHolds, true);
          count++;
        }
      }
    }
    assert.equal(count, 36);
  }],
  ['SAF-S06', 'Structure: Reject Full omitting Total, Global before Detail, zero Fields, two Headers', () => {
    assertReject(evaluateArray(makeQFull({ omitTotalRegion: true })), 'FORM_STRUCTURE_MISMATCH', 'omitTotal');
    assertReject(evaluateArray(makeQFull({ globalPosition: 'before-detail' })), 'INVALID_REGION_ORDER', 'globalBeforeDetail');
    assertReject(evaluateArray(makeQFull({ fields: [] })), 'ZERO_FIELDS', 'zeroFields');
    assertReject(evaluateArray(makeQFull({ headerRows: 2 })), 'INVALID_HEADER_COUNT', 'twoHeaders');
  }],
  ['SAF-S07', 'Structure: Reject referencing absent Yield in Global-only array', () => {
    const p = parseReference('q.y', 'global-only');
    assert.equal(p.ok, false);
    assert.equal(p.code, 'ABSENT_REGION_REFERENCE');
    const res = evaluateArray({
      name: 'q', form: 'global-only', references: ['q.y'],
      fields: [{ id: 'x', label: 'x', unit: 'item', global: { operation: 'SUM', inputs: ['x'] } }],
      rows: [{ label: 'R1', values: { x: 1 } }],
    });
    assertReject(res, 'ABSENT_REGION_REFERENCE', 'absentYield');
  }],
  ['SAF-S08', 'Notation: Array name syntax ^[a-z]+$ accepts plan only', () => {
    assert.equal(validateArrayName('plan').ok, true);
    assert.equal(validateArrayName('plan2').ok, false);
    assert.equal(validateArrayName('Plan').ok, false);
    assert.equal(validateArrayName('plan_a').ok, false);
  }],
  ['SAF-S09', 'Notation: Valid region/intersection pairs and reject composite q.r.f', () => {
    const a = parseReference('q.a', 'full');
    const hc = parseReference('q.h.c', 'full');
    const n = parseReference('q.n', 'full');
    const df = parseReference('q.d.f', 'full');
    const y = parseReference('q.y', 'full');
    const gt = parseReference('q.g.t', 'full');
    for (const r of [a, hc, n, df, y, gt]) assert.equal(r.ok, true);
    assert.equal(a.canonical, hc.canonical);
    assert.equal(n.canonical, df.canonical);
    assert.equal(y.canonical, gt.canonical);
    const bad = parseReference('q.r.f', 'full');
    assert.equal(bad.ok, false);
    assert.equal(bad.code, 'INVALID_INTERSECTION_NOTATION');
  }],
  ['SAF-S10', 'Identity: Renaming display label preserves ID; duplicate ID rejected', () => {
    const renamed = evaluateArray(makeQFull({
      fields: [
        { id: 'x', label: 'Quantity', unit: 'item', global: { operation: 'SUM', inputs: ['x'] } },
        { id: 'y', label: 'y', unit: 'item', global: { operation: 'SUM', inputs: ['y'] } },
      ],
    }));
    assert.equal(renamed.ok, true);
    assert.equal(renamed.globals.x.value.eq(6n), true);
    assert.equal(renamed.yield.value.eq(14n), true);
    const dup = evaluateArray(makeQFull({
      fields: [
        { id: 'x', label: 'Quantity', unit: 'item', global: { operation: 'SUM', inputs: ['x'] } },
        { id: 'x', label: 'Second', unit: 'item', global: { operation: 'SUM', inputs: ['x'] } },
      ],
    }));
    assertReject(dup, 'DUPLICATE_FIELD_ID', 'duplicateId');
  }],

  // Section 3 — Contracts and dependency graph (9 cases)
  ['SAF-D01', 'Dependency: Global on x may declare x and y inputs (sum = 14 items)', () => {
    const res = evaluateArray(makeQFull({
      fields: [
        { id: 'x', label: 'x', unit: 'item', global: { operation: 'SUM', inputs: ['x', 'y'] } },
        { id: 'y', label: 'y', unit: 'item', global: { operation: 'SUM', inputs: ['y'] } },
      ],
    }));
    assert.equal(res.ok, true);
    assert.equal(res.globals.x.value.eq(14n), true);
    assert.equal(res.globals.x.unit, 'item');
  }],
  ['SAF-D02', 'Dependency: Reject undeclared y input in Global on x', () => {
    const res = evaluateArray(makeQFull({
      fields: [
        { id: 'x', label: 'x', unit: 'item', global: { operation: 'SUM', inputs: ['x'], usedFields: ['x', 'y'] } },
        { id: 'y', label: 'y', unit: 'item', global: { operation: 'SUM', inputs: ['y'] } },
      ],
    }));
    assertReject(res, 'UNDECLARED_NUMERICAL_INPUT', 'undeclaredY');
  }],
  ['SAF-D03', 'Dependency: Reject Global->Total, Total->Global, Global->Yield, Total->Yield', () => {
    assertReject(evaluateArray(makeQFull({
      fields: [
        { id: 'x', label: 'x', unit: 'item', global: { operation: 'SUM', inputs: ['x'], dependsOnRegions: ['total'] } },
        { id: 'y', label: 'y', unit: 'item', global: { operation: 'SUM', inputs: ['y'] } },
      ],
    })), 'FORBIDDEN_DEPENDENCY', 'globalReadsTotal');
    assertReject(evaluateArray(makeQFull({
      total: { operation: 'SUM', inputs: ['x', 'y'], dependsOnRegions: ['global'] },
    })), 'FORBIDDEN_DEPENDENCY', 'totalReadsGlobal');
    assertReject(evaluateArray(makeQFull({
      fields: [
        { id: 'x', label: 'x', unit: 'item', global: { operation: 'SUM', inputs: ['x'], dependsOnRegions: ['yield'] } },
        { id: 'y', label: 'y', unit: 'item', global: { operation: 'SUM', inputs: ['y'] } },
      ],
    })), 'FORBIDDEN_DEPENDENCY', 'globalReadsYield');
    assertReject(evaluateArray(makeQFull({
      total: { operation: 'SUM', inputs: ['x', 'y'], dependsOnRegions: ['yield'] },
    })), 'FORBIDDEN_DEPENDENCY', 'totalReadsYield');
  }],
  ['SAF-D04', 'Dependency: Reject Total reading x from another Detail row', () => {
    const res = evaluateArray(makeQFull({
      total: { operation: 'SUM', inputs: ['x', 'y'], dependsOnRegions: ['other_detail_row'] },
    }));
    assertReject(res, 'CROSS_ROW_TOTAL_DEPENDENCY', 'crossRowTotal');
  }],
  ['SAF-D05', 'Contract: Row 2 override x*2 gives Totals 5 and 8, Yield 13, cross-foot N/A', () => {
    const res = evaluateArray(makeQFull({
      totalOverrides: { 1: { operation: 'MUL', inputs: ['x'], constant: 2, constantUnit: 'unitless', outputUnit: 'item' } },
    }));
    assert.equal(res.ok, true);
    assert.equal(res.totals[0].value.eq(5n), true);
    assert.equal(res.totals[1].value.eq(8n), true);
    assert.equal(res.yield.value.eq(13n), true);
    assert.equal(res.crossFoot.status, 'NOT_APPLICABLE');
  }],
  ['SAF-D06', 'Contract: Global y=NONE and row 2 Total=NONE are not_applicable; Yield=5', () => {
    const res = evaluateArray(makeQFull({
      fields: [
        { id: 'x', label: 'x', unit: 'item', global: { operation: 'SUM', inputs: ['x'] } },
        { id: 'y', label: 'y', unit: 'item', global: { operation: 'NONE' } },
      ],
      totalOverrides: { 1: { operation: 'NONE' } },
    }));
    assert.equal(res.ok, true);
    assert.equal(res.globals.y.state, 'not_applicable');
    assert.equal(res.totals[1].state, 'not_applicable');
    assert.equal(res.yield.value.eq(5n), true);
  }],
  ['SAF-D07', 'Dependency: Reject same-array derived-on-derived share (D5)', () => {
    const res = evaluateArray(makeQFull({
      total: { operation: 'SUM', inputs: ['x', 'y'], dependsOnRegions: ['derived_same_array'] },
    }));
    assertReject(res, 'FORBIDDEN_SAME_ARRAY_DERIVED', 'sameArrayShare');
  }],
  ['SAF-D08', 'Cross-array: One-way A->B allowed; feedback A->B->A rejected', () => {
    assert.equal(validateCrossArrayGraph([['a', 'b']]).ok, true);
    const cyc = validateCrossArrayGraph([['a', 'b'], ['b', 'a']]);
    assert.equal(cyc.ok, false);
    assert.equal(cyc.code, 'CROSS_ARRAY_CYCLE');
  }],
  ['SAF-D09', 'Contract: Reject numeric Field missing Global operation (no implied SUM)', () => {
    const res = evaluateArray(makeQFull({
      fields: [
        { id: 'x', label: 'x', unit: 'item', global: {} },
        { id: 'y', label: 'y', unit: 'item', global: { operation: 'SUM', inputs: ['y'] } },
      ],
    }));
    assertReject(res, 'MISSING_GLOBAL_CONTRACT', 'missingGlobalOp');
  }],

  // Section 4 — Yield, cross-foot and reconciliation (13 cases)
  ['SAF-Y01', 'Yield: Nucleus-wide SUM over x and y yields 14 items', () => {
    const res = evaluateArray(makeQFull({
      yield: { mode: 'nucleus-wide', operation: 'SUM', inputs: ['x', 'y'], outputUnit: 'item' },
    }));
    assert.equal(res.ok, true);
    assert.equal(res.yield.value.eq(14n), true);
    assert.equal(res.yield.unit, 'item');
  }],
  ['SAF-Y02', 'Yield: Global-Total using Global only = 14; using Total only = 14', () => {
    const gOnly = evaluateArray(makeQFull({
      yield: { mode: 'global-total', source: 'global', operation: 'SUM', inputs: ['x', 'y'] },
    }));
    const tOnly = evaluateArray(makeQFull({
      yield: { mode: 'global-total', source: 'total', operation: 'SUM' },
    }));
    assert.equal(gOnly.yield.value.eq(14n), true);
    assert.equal(tOnly.yield.value.eq(14n), true);
  }],
  ['SAF-Y03', 'Yield: Consolidation returns 14 on match, derivation_error on mismatch (10 vs 9)', () => {
    const match = evaluateArray(makeQFull({
      yield: { mode: 'consolidation', operation: 'COMPARE', agreementPolicy: 'return_agreed', mismatchPolicy: 'derivation_error' },
    }));
    assert.equal(match.ok, true);
    assert.equal(match.yield.state, 'populated');
    assert.equal(match.yield.value.eq(14n), true);

    const mismatch = evaluateArray(makeQFull({
      yield: {
        mode: 'consolidation', operation: 'COMPARE', agreementPolicy: 'return_agreed', mismatchPolicy: 'derivation_error',
        overrideTotals: [populated(5, 'item'), populated(10, 'item')],
      },
    }));
    assert.equal(mismatch.ok, true);
    assert.equal(mismatch.yield.state, 'derivation_error');
  }],
  ['SAF-Y04', 'Yield: Reject Full array missing Yield operation even if mode given', () => {
    assertReject(evaluateArray(makeQFull({ yield: { mode: 'global-total' } })), 'MISSING_YIELD_CONTRACT', 'missingYieldOp');
  }],
  ['SAF-Y05', 'Yield (v0.5.0 T01): Reject Yield operation NONE on Full array', () => {
    assertReject(evaluateArray(makeQFull({ yield: { mode: 'global-total', operation: 'NONE' } })), 'YIELD_NONE_PROHIBITED', 'yieldNone');
  }],
  ['SAF-Y06', 'Yield (v0.5.0 T01): Zero Detail rows with Nucleus-wide SUM produces unavailable (not NONE)', () => {
    const res = evaluateArray(makeQFull({
      rows: [],
      yield: { mode: 'nucleus-wide', operation: 'SUM', inputs: ['x', 'y'] },
    }));
    assert.equal(res.ok, true);
    assert.equal(res.geometry.hasYield, true);
    assert.equal(res.yield.state, 'unavailable');
    assert.notEqual(res.yield.state, 'not_applicable');
  }],
  ['SAF-C01', 'Cross-foot: Equivalent additive Q passes (14 == 14)', () => {
    const res = evaluateArray(makeQFull());
    assert.equal(res.ok, true);
    assert.equal(res.crossFoot.status, 'PASS');
    assert.equal(res.crossFoot.globalSum.value.eq(14n), true);
    assert.equal(res.crossFoot.totalSum.value.eq(14n), true);
  }],
  ['SAF-C02', 'Cross-foot: Candidate Totals 5 and 10 fail exact comparison (15 != 14)', () => {
    const res = evaluateArray(makeQFull({ candidateTotals: [populated(5, 'item'), populated(10, 'item')] }));
    assert.equal(res.ok, true);
    assert.equal(res.crossFoot.status, 'FAIL');
    assert.equal(res.crossFoot.globalSum.value.eq(14n), true);
    assert.equal(res.crossFoot.totalSum.value.eq(15n), true);
  }],
  ['SAF-C03', 'Tolerance: Absolute 0.005 items passes 14.000 vs 14.004, fails 14.000 vs 14.006, values unchanged', () => {
    const a = populated('14.000', 'item');
    const b1 = populated('14.004', 'item');
    const b2 = populated('14.006', 'item');
    const tol = { kind: 'absolute', value: '0.005', unit: 'item' };
    const r1 = compareQuantities(a, b1, tol);
    const r2 = compareQuantities(a, b2, tol);
    assert.equal(r1.ok && r1.match, true);
    assert.equal(r2.ok && !r2.match, true);
    assert.equal(b1.value.eq(Rational.from('14.004')), true);
    assert.equal(b2.value.eq(Rational.from('14.006')), true);
  }],
  ['SAF-C04', 'Cross-foot (v0.5.0 T02): Valid D05 override or row 2 excluding y makes cross-foot N/A without rejecting', () => {
    const r1 = evaluateArray(makeQFull({
      totalOverrides: { 1: { operation: 'MUL', inputs: ['x'], constant: 2, constantUnit: 'unitless', outputUnit: 'item' } },
    }));
    const r2 = evaluateArray(makeQFull({
      totalOverrides: { 1: { operation: 'SUM', inputs: ['x'], outputUnit: 'item' } },
    }));
    assert.equal(r1.ok, true);
    assert.equal(r1.crossFoot.status, 'NOT_APPLICABLE');
    assert.equal(r2.ok, true);
    assert.equal(r2.crossFoot.status, 'NOT_APPLICABLE');
  }],
  ['SAF-C05', 'Cross-foot (v0.5.0 T02): Equivalent row override (SUM x,y) still requires cross-foot and passes 14==14', () => {
    const res = evaluateArray(makeQFull({
      totalOverrides: { 1: { operation: 'SUM', inputs: ['x', 'y'], outputUnit: 'item' } },
    }));
    assert.equal(res.ok, true);
    assert.equal(res.crossFoot.status, 'PASS');
  }],
  ['SAF-C06', 'Units: Invoice Global items vs Total USD cross-foot N/A; incompatible sum rejected', () => {
    const inv = evaluateArray({
      name: 'invoice', form: 'full', emptyInputPolicy: 'unavailable',
      fields: [
        { id: 'quantity', label: 'Quantity', unit: 'item', global: { operation: 'SUM', inputs: ['quantity'], outputUnit: 'item' } },
        { id: 'rate', label: 'Rate', unit: 'USD/item', global: { operation: 'NONE' } },
      ],
      total: { operation: 'MUL', inputs: ['quantity', 'rate'], outputUnit: 'USD' },
      yield: { mode: 'global-total', source: 'total', operation: 'SUM', outputUnit: 'USD' },
      rows: [{ label: 'Line 1', values: { quantity: populated(10, 'item'), rate: populated('5.00', 'USD/item') } }],
    });
    assert.equal(inv.ok, true);
    assert.equal(inv.crossFoot.status, 'NOT_APPLICABLE');
    const badCmp = compareQuantities(populated(10, 'item'), populated('50.00', 'USD'));
    assert.equal(badCmp.ok, false);
    assert.equal(badCmp.code, 'INCOMPATIBLE_UNITS');
  }],
  ['SAF-C07', 'Consolidation: Reject missing agreement/mismatch policy without profile', () => {
    assertReject(
      evaluateArray(makeQFull({ yield: { mode: 'consolidation', operation: 'COMPARE' } })),
      'INCOMPLETE_CONSOLIDATION_POLICY',
      'incompleteConsolidation'
    );
  }],

  // Section 5 — Types, states and execution policies (12 cases)
  ['SAF-V01', 'Types: Numeric identifiers without declared Global operation rejected', () => {
    const res = evaluateArray({
      name: 'ids', form: 'global-only',
      fields: [{ id: 'code', label: 'ID', unit: 'identifier', global: {} }],
      rows: [{ label: 'R1', values: { code: populated(101, 'identifier') } }],
    });
    assertReject(res, 'MISSING_GLOBAL_CONTRACT', 'numericIdNoOp');
  }],
  ['SAF-V02', 'Units: 10 items * USD 5.00/item = USD 50.00', () => {
    const res = evaluateArray({
      name: 'line', form: 'total-only',
      fields: [
        { id: 'q', label: 'Qty', unit: 'item' },
        { id: 'r', label: 'Rate', unit: 'USD/item' },
      ],
      total: { operation: 'MUL', inputs: ['q', 'r'] },
      rows: [{ label: 'L1', values: { q: populated(10, 'item'), r: populated('5.00', 'USD/item') } }],
    });
    assert.equal(res.ok, true);
    assert.equal(res.totals[0].value.eq(50n), true);
    assert.equal(res.totals[0].unit, 'USD');
  }],
  ['SAF-V03', 'Units: Reject summing 10 items and USD 5.00 without conversion', () => {
    const res = evaluateArray({
      name: 'badsum', form: 'total-only',
      fields: [
        { id: 'q', label: 'Qty', unit: 'item' },
        { id: 'amt', label: 'Amt', unit: 'USD' },
      ],
      total: { operation: 'SUM', inputs: ['q', 'amt'] },
      rows: [{ label: 'L1', values: { q: populated(10, 'item'), amt: populated('5.00', 'USD') } }],
    });
    assertReject(res, 'INCOMPATIBLE_UNITS', 'sumIncompatibleUnits');
  }],
  ['SAF-V04', 'States: Seven distinct semantic cell states + omitted region separate', () => {
    assert.equal(VALUE_STATES.length, 7);
    const distinct = [
      populated(0, 'item'), emptyCell(), nullCell(), invalidCell(),
      unavailableCell(), derivationErrorCell(), notApplicableCell(),
    ];
    assert.equal(new Set(distinct.map((c) => c.state)).size, 7);
    assert.equal(distinct[0].state, 'populated');
    assert.equal(distinct[0].value.eq(0n), true);
    assert.equal(parseReference('s.g', 'source-only').code, 'ABSENT_REGION_REFERENCE');
  }],
  ['SAF-V05', 'Empty-cell policies on SUM(10, empty, 20): skip=30, zero=30, propagate=empty, error=derivation_error', () => {
    const run = (policy) => evaluateArray({
      name: 'emp', form: 'global-only', emptyCellPolicy: policy, emptyInputPolicy: 'unavailable',
      fields: [{ id: 'x', label: 'x', unit: 'item', global: { operation: 'SUM', inputs: ['x'] } }],
      rows: [
        { label: 'R1', values: { x: populated(10, 'item') } },
        { label: 'R2', values: { x: emptyCell() } },
        { label: 'R3', values: { x: populated(20, 'item') } },
      ],
    });
    assert.equal(run('skip').globals.x.value.eq(30n), true);
    assert.equal(run('zero').globals.x.value.eq(30n), true);
    assert.equal(run('propagate').globals.x.state, 'empty');
    assert.equal(run('error').globals.x.state, 'derivation_error');
  }],
  ['SAF-V06', 'Empty-cell policies on AVG(10, empty, 20): skip=15, zero=10', () => {
    const run = (policy) => evaluateArray({
      name: 'avg', form: 'global-only', emptyCellPolicy: policy, emptyInputPolicy: 'unavailable',
      fields: [{ id: 'x', label: 'x', unit: 'item', global: { operation: 'AVG', inputs: ['x'] } }],
      rows: [
        { label: 'R1', values: { x: populated(10, 'item') } },
        { label: 'R2', values: { x: emptyCell() } },
        { label: 'R3', values: { x: populated(20, 'item') } },
      ],
    });
    assert.equal(run('skip').globals.x.value.eq(15n), true);
    assert.equal(run('zero').globals.x.value.eq(10n), true);
  }],
  ['SAF-V07', 'Empty input set (0 Detail rows or all skipped): unavailable vs zero per declared policy', () => {
    const run = (emptyInputPolicy, rows) => evaluateArray({
      name: 'ei', form: 'global-only', emptyCellPolicy: 'skip', emptyInputPolicy,
      fields: [{ id: 'x', label: 'x', unit: 'item', global: { operation: 'SUM', inputs: ['x'] } }],
      rows,
    });
    const allSkipped = [{ label: 'R1', values: { x: emptyCell() } }];
    assert.equal(run('unavailable', []).globals.x.state, 'unavailable');
    assert.equal(run('zero', []).globals.x.value.eq(0n), true);
    assert.equal(run('unavailable', allSkipped).globals.x.state, 'unavailable');
    assert.equal(run('zero', allSkipped).globals.x.value.eq(0n), true);
  }],
  ['SAF-V08', 'Empty input set: AVG over no eligible inputs without empty-input policy rejected', () => {
    const res = evaluateArray({
      name: 'avgempty', form: 'global-only', emptyCellPolicy: 'skip',
      fields: [{ id: 'x', label: 'x', unit: 'item', global: { operation: 'AVG', inputs: ['x'] } }],
      rows: [],
    });
    assertReject(res, 'MISSING_EMPTY_INPUT_POLICY', 'avgMissingEmptyInputPolicy');
  }],
  ['SAF-V09', 'Errors: Division by zero (2 / 0) produces derivation_error under strict policy', () => {
    const res = evaluateArray({
      name: 'divz', form: 'total-only', errorPolicy: 'strict',
      fields: [{ id: 'x', label: 'x', unit: 'item' }, { id: 'y', label: 'y', unit: 'item' }],
      total: { operation: 'DIV', inputs: ['x', 'y'] },
      rows: [{ label: 'R1', values: { x: populated(2, 'item'), y: populated(0, 'item') } }],
    });
    assert.equal(res.ok, true);
    assert.equal(res.totals[0].state, 'derivation_error');
    assert.equal(res.totals[0].reason, 'division_by_zero');
  }],
  ['SAF-V10', 'Tolerance: Reject relative tolerance missing referenceScale or nearZeroRule', () => {
    assertReject(
      evaluateArray(makeQFull({ tolerance: { kind: 'relative', value: '0.01' } })),
      'INCOMPLETE_RELATIVE_TOLERANCE',
      'incompleteRelativeTol'
    );
  }],
  ['SAF-V11', 'Precedence: Field override (error) > Array (zero) > Profile (skip)', () => {
    const res = evaluateArray({
      name: 'prec', form: 'global-only',
      profile: { emptyCellPolicy: 'skip', emptyInputPolicy: 'unavailable' },
      emptyCellPolicy: 'zero',
      fields: [
        { id: 'a', label: 'A', unit: 'item', global: { operation: 'SUM', inputs: ['a'], emptyCellPolicy: 'error' } },
        { id: 'b', label: 'B', unit: 'item', global: { operation: 'AVG', inputs: ['b'] } },
      ],
      rows: [
        { label: 'R1', values: { a: populated(10, 'item'), b: populated(10, 'item') } },
        { label: 'R2', values: { a: emptyCell(), b: emptyCell() } },
        { label: 'R3', values: { a: populated(20, 'item'), b: populated(20, 'item') } },
      ],
    });
    assert.equal(res.ok, true);
    assert.equal(res.globals.a.state, 'derivation_error');
    assert.equal(res.globals.b.value.eq(10n), true); // Array policy 'zero' => (10+0+20)/3 = 10
  }],
  ['SAF-V12', 'Profile limits (I9): Profile cannot override D3 or remove required Field region', () => {
    assertReject(
      evaluateArray(makeQFull({ profile: { allowGlobalReadsTotal: true } })),
      'PROFILE_CANNOT_OVERRIDE_CORE',
      'profileOverrideD3'
    );
    assertReject(
      evaluateArray(makeQFull({ profile: { omitFieldRegion: true } })),
      'PROFILE_CANNOT_OVERRIDE_CORE',
      'profileRemoveFields'
    );
  }],

  // Section 6 — Worked-example reference cases (6 cases)
  ['SAF-E01', 'Worked example §12: Source-only inventory (3 rows, 2 Fields, Body == Nucleus)', () => {
    const res = evaluateArray({
      name: 'inventory', form: 'source-only',
      fields: [
        { id: 'category', label: 'Category', unit: 'text' },
        { id: 'qty', label: 'Quantity', unit: 'item' },
      ],
      rows: [
        { label: 'Widget', values: { category: populated(1, 'text'), qty: populated(10, 'item') } },
        { label: 'Gadget', values: { category: populated(2, 'text'), qty: populated(6, 'item') } },
        { label: 'Bolt', values: { category: populated(3, 'text'), qty: populated(100, 'item') } },
      ],
    });
    assert.equal(res.ok, true);
    assert.equal(res.geometry.detailCount, 3);
    assert.equal(res.geometry.fieldCount, 2);
    assert.equal(res.geometry.bodyCoincidesWithNucleus, true);
    assert.equal(res.geometry.bodyCells, 6);
  }],
  ['SAF-E02', 'Worked example §12: Invoice (Global 116 items, Totals 50/75/25 USD, Yield 150 USD, cross-foot N/A)', () => {
    const res = evaluateArray({
      name: 'invoice', form: 'full', emptyCellPolicy: 'error', emptyInputPolicy: 'error', errorPolicy: 'strict',
      fields: [
        { id: 'quantity', label: 'Quantity', unit: 'item', global: { operation: 'SUM', inputs: ['quantity'], outputUnit: 'item' } },
        { id: 'rate', label: 'Rate', unit: 'USD/item', global: { operation: 'NONE' } },
      ],
      total: { operation: 'MUL', inputs: ['quantity', 'rate'], outputUnit: 'USD' },
      yield: { mode: 'global-total', source: 'total', operation: 'SUM', outputUnit: 'USD' },
      rows: [
        { label: 'Widget', values: { quantity: populated(10, 'item'), rate: populated('5.00', 'USD/item') } },
        { label: 'Gadget', values: { quantity: populated(6, 'item'), rate: populated('12.50', 'USD/item') } },
        { label: 'Bolt', values: { quantity: populated(100, 'item'), rate: populated('0.25', 'USD/item') } },
      ],
    });
    assert.equal(res.ok, true);
    assert.equal(res.globals.quantity.value.eq(116n), true);
    assert.equal(res.globals.rate.state, 'not_applicable');
    assert.deepEqual(res.totals.map((c) => c.value.toString()), ['50', '75', '25']);
    assert.equal(res.yield.value.eq(150n), true);
    assert.equal(res.yield.unit, 'USD');
    assert.equal(res.crossFoot.status, 'NOT_APPLICABLE');
  }],
  ['SAF-E03', 'Worked example §13.1: Quarterly sales (Global 23/47/75, Total 60/45/40, Yield & cross-foot 145)', () => {
    const res = evaluateArray({
      name: 'quarterly', form: 'full', emptyCellPolicy: 'error', emptyInputPolicy: 'unavailable',
      fields: [
        { id: 'q1', label: 'Q1', unit: 'item', global: { operation: 'SUM', inputs: ['q1'] } },
        { id: 'q2', label: 'Q2', unit: 'item', global: { operation: 'SUM', inputs: ['q2'] } },
        { id: 'q3', label: 'Q3', unit: 'item', global: { operation: 'SUM', inputs: ['q3'] } },
      ],
      total: { operation: 'SUM', inputs: ['q1', 'q2', 'q3'] },
      yield: { mode: 'consolidation', operation: 'COMPARE', agreementPolicy: 'return_agreed', mismatchPolicy: 'derivation_error' },
      rows: [
        { label: 'A', values: { q1: 10, q2: 20, q3: 30 } },
        { label: 'B', values: { q1: 5, q2: 15, q3: 25 } },
        { label: 'C', values: { q1: 8, q2: 12, q3: 20 } },
      ],
    });
    assert.equal(res.ok, true);
    assert.deepEqual(['q1', 'q2', 'q3'].map((k) => res.globals[k].value.toString()), ['23', '47', '75']);
    assert.deepEqual(res.totals.map((c) => c.value.toString()), ['60', '45', '40']);
    assert.equal(res.yield.value.eq(145n), true);
    assert.equal(res.crossFoot.status, 'PASS');
  }],
  ['SAF-E04', 'Worked example §13.2: Cargo draft-survey (Global 8700/24300 t, Total 7800/7800 t, Yield 15600 t)', () => {
    const res = evaluateArray({
      name: 'cargo', form: 'full', emptyCellPolicy: 'error', emptyInputPolicy: 'unavailable',
      fields: [
        { id: 'initial', label: 'Initial', unit: 't', global: { operation: 'SUM', inputs: ['initial'], outputUnit: 't' } },
        { id: 'final', label: 'Final', unit: 't', global: { operation: 'SUM', inputs: ['final'], outputUnit: 't' } },
      ],
      total: { operation: 'SUB', inputs: ['final', 'initial'], outputUnit: 't' },
      yield: { mode: 'global-total', source: 'total', operation: 'SUM', outputUnit: 't' },
      rows: [
        { label: 'Hold 1', values: { initial: populated(4500, 't'), final: populated(12300, 't') } },
        { label: 'Hold 2', values: { initial: populated(4200, 't'), final: populated(12000, 't') } },
      ],
    });
    assert.equal(res.ok, true);
    assert.equal(res.globals.initial.value.eq(8700n), true);
    assert.equal(res.globals.final.value.eq(24300n), true);
    assert.deepEqual(res.totals.map((c) => c.value.toString()), ['7800', '7800']);
    assert.equal(res.yield.value.eq(15600n), true);
    assert.equal(res.crossFoot.status, 'NOT_APPLICABLE');
    // Declared domain-specific reconciliation: 24300 - 8700 == 15600
    assert.equal(res.globals.final.value.sub(res.globals.initial.value).eq(15600n), true);
  }],
  ['SAF-E05', 'Worked example §14.1: Spreadsheet dataset arithmetic only (Global 14900/15450, Total 200/300/50, Yield 550; Excel runtime separate)', () => {
    const res = evaluateArray({
      name: 'cargohold', form: 'full', emptyCellPolicy: 'error', emptyInputPolicy: 'unavailable',
      fields: [
        { id: 'initial', label: 'Initial Tonnage', unit: 't', global: { operation: 'SUM', inputs: ['initial'], outputUnit: 't' } },
        { id: 'loaded', label: 'Loaded Tonnage', unit: 't', global: { operation: 'SUM', inputs: ['loaded'], outputUnit: 't' } },
      ],
      total: { operation: 'SUB', inputs: ['loaded', 'initial'], outputUnit: 't' },
      yield: { mode: 'global-total', source: 'total', operation: 'SUM', outputUnit: 't' },
      rows: [
        { label: 'Hold 1', values: { initial: populated(5000, 't'), loaded: populated(5200, 't') } },
        { label: 'Hold 2', values: { initial: populated(4800, 't'), loaded: populated(5100, 't') } },
        { label: 'Hold 3', values: { initial: populated(5100, 't'), loaded: populated(5150, 't') } },
      ],
    });
    assert.equal(res.ok, true);
    assert.equal(res.globals.initial.value.eq(14900n), true);
    assert.equal(res.globals.loaded.value.eq(15450n), true);
    assert.deepEqual(res.totals.map((c) => c.value.toString()), ['200', '300', '50']);
    assert.equal(res.yield.value.eq(550n), true);
  }],
  ['SAF-E06', 'Worked example §14.2: Parse illustrative JSON block in SAF-CORE.md (JSON syntax only)', () => {
    const core = readFileSync(join(ROOT, 'SAF-CORE.md'), 'utf8');
    const sec = core.split('### 14.2 Declaration and serialization example')[1];
    assert.ok(sec, 'SAF-CORE.md §14.2 heading missing');
    const match = sec.match(/```json\r?\n([\s\S]*?)\r?\n```/);
    assert.ok(match, 'SAF-CORE.md §14.2 JSON code block missing');
    const parsed = JSON.parse(match[1]);
    assert.equal(parsed.array, 'invoice');
    assert.equal(parsed.form, 'full');
    assert.equal(Array.isArray(parsed.fields) && parsed.fields.length === 2, true);
  }],
];

// Regression checks outside the 50-case catalog. They report separately and never change its totals.
function runCrate(grades, total, { overrides = true, emptyCellPolicy = 'skip', cells = [[120, 20], [90, null], [60, 10], [null, null]] } = {}) {
  const kg = (v) => (v === null ? emptyCell() : typeof v === 'number' ? populated(v, 'kg') : v);
  return evaluateArray({
    name: 'crate', form: 'full', emptyCellPolicy, emptyInputPolicy: 'unavailable', errorPolicy: 'strict',
    fields: [
      { id: 'gross', label: 'Gross', unit: 'kg', global: { operation: 'SUM', inputs: ['gross'], outputUnit: 'kg', emptyCellPolicy: 'skip' } },
      { id: 'tare', label: 'Tare', unit: 'kg', global: { operation: 'AVG', inputs: ['tare'], outputUnit: 'kg', emptyCellPolicy: 'zero' } },
      { id: 'grade', label: 'Grade', global: { operation: 'NONE' } },
    ],
    total,
    totalOverrides: overrides ? { 1: { operation: 'SUM', inputs: ['gross'], outputUnit: 'kg', emptyCellPolicy: 'skip' } } : {},
    yield: { mode: 'global-total', source: 'total', operation: 'SUM', emptyCellPolicy: 'skip' },
    rows: cells.map(([gross, tare], i) => ({
      // The harness has no category values, so eligibility stands in for grade A.
      label: `Crate ${i + 1}`, eligible: grades[i] === 'A', values: { gross: kg(gross), tare: kg(tare), grade: emptyCell() },
    })),
  });
}

const REGRESSIONS = [
  ['#86 crate example: propagate gives an empty Total and Yield 240 kg', () => {
    const net = { operation: 'SUB', inputs: ['gross', 'tare'], outputUnit: 'kg', emptyCellPolicy: 'propagate' };
    for (const [grades, eligible] of [['AABA', true], ['BBBB', false]]) {
      const res = runCrate(grades, net);
      assert.equal(res.ok, true);
      assert.deepEqual(res.totals.map((t) => t.state), ['populated', 'populated', 'populated', 'empty']);
      [100n, 90n, 50n].forEach((v, i) => assert.equal(res.totals[i].value.eq(v), true));
      assert.equal(res.yield.state, 'populated');
      assert.equal(res.yield.value.eq(240n), true);
      assert.equal(res.yield.unit, 'kg');
      assert.equal(res.crossFoot.status, 'NOT_APPLICABLE');
      assert.equal(res.globals.grade.state, 'not_applicable');
      assert.equal(res.globals.gross.state, eligible ? 'populated' : 'unavailable');
      assert.equal(res.globals.tare.state, eligible ? 'populated' : 'unavailable');
      if (eligible) {
        assert.equal(res.globals.gross.value.eq(210n), true);
        assert.equal(res.globals.tare.value.mul(3n).eq(20n), true);
      }
    }
  }],
  ['#86 SUB, MUL and DIV apply propagate, zero and error to an empty input', () => {
    const crate2 = (operation, emptyCellPolicy, inputs = ['gross', 'tare']) =>
      runCrate('AAAA', { operation, inputs, emptyCellPolicy }, { overrides: false }).totals[1];
    for (const op of ['SUB', 'MUL', 'DIV']) {
      assert.equal(crate2(op, 'propagate').state, 'empty', op);
      const failed = crate2(op, 'error');
      assert.deepEqual([failed.state, failed.reason], ['derivation_error', 'empty_cell_error'], op);
    }
    assert.equal(crate2('SUB', 'zero').value.eq(90n), true);
    assert.equal(crate2('MUL', 'zero').value.eq(0n), true);
    assert.equal(crate2('DIV', 'zero').reason, 'division_by_zero');
    assert.equal(crate2('DIV', 'zero', ['tare', 'gross']).value.eq(0n), true);
  }],
  ['#86 an invalid input is an error even next to an empty one, in either order', () => {
    const total = { operation: 'SUB', inputs: ['gross', 'tare'], emptyCellPolicy: 'propagate' };
    const res = runCrate('BB', total, { overrides: false, cells: [[null, invalidCell('bad')], [invalidCell('bad'), null]] });
    assert.deepEqual(res.totals.map((t) => t.state), ['derivation_error', 'derivation_error']);
  }],
  ['#86 an empty input without a declared policy is rejected, as for SUM', () => {
    const res = runCrate('AAAA', { operation: 'SUB', inputs: ['gross', 'tare'] }, { overrides: false, emptyCellPolicy: null });
    assertReject(res, 'MISSING_EMPTY_CELL_POLICY', 'undeclared policy');
  }],
];

// Verify exact 1:1 parity against docs/conformance-test-catalog.md
const catalogText = readFileSync(join(ROOT, 'docs', 'conformance-test-catalog.md'), 'utf8');
const catalogIds = [...catalogText.matchAll(/^\|\s*(SAF-[A-Z]\d{2})\s*\|/gm)].map((m) => m[1]);
const runnerIds = CASES.map(([id]) => id);

const dupRunner = runnerIds.filter((id, idx) => runnerIds.indexOf(id) !== idx);
const missing = catalogIds.filter((id) => !runnerIds.includes(id));
const extra = runnerIds.filter((id) => !catalogIds.includes(id));

if (dupRunner.length || missing.length || extra.length || catalogIds.length !== 50) {
  console.error('Catalog parity failure:', { catalogCount: catalogIds.length, dupRunner, missing, extra });
  process.exit(1);
}

let passed = 0;
let failed = 0;
const failures = [];

for (const [id, title, fn] of CASES) {
  try {
    fn();
    passed++;
  } catch (err) {
    failed++;
    failures.push({ id, title, error: err instanceof Error ? err.message : String(err) });
  }
}

console.log(`SAF v0.5.0 Reference Harness (${process.version}): ${passed}/${CASES.length} PASS, ${failed} FAIL, 0 NOT RUN`);
console.log('Scope: synthetic in-memory fixtures only (E05 = arithmetic only, Excel runtime separate; E06 = JSON syntax only).');
let regressionsPassed = 0;
for (const [title, fn] of REGRESSIONS) {
  try {
    fn();
    regressionsPassed++;
  } catch (err) {
    failures.push({ id: 'REGRESSION', title, error: err instanceof Error ? err.message : String(err) });
  }
}
console.log(`Regression checks outside the catalog: ${regressionsPassed}/${REGRESSIONS.length} PASS`);
if (failures.length > 0) {
  for (const f of failures) {
    console.error(`FAIL ${f.id} (${f.title}): ${f.error}`);
  }
  process.exit(1);
}
