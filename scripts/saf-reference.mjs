/**
 * Pure, dependency-free in-memory SAF v0.5.0 Draft reference model (Issue #26).
 *
 * Supporting verification tooling only — not a normative SAF runtime, public
 * serialization, expression language, or formal G03 Inspection.
 * Zero eval, zero network, zero filesystem I/O, zero external dependencies.
 */

export const FORMS = Object.freeze(['full', 'global-only', 'total-only', 'source-only']);

export const VALUE_STATES = Object.freeze([
  'populated',
  'empty',
  'null',
  'invalid',
  'unavailable',
  'derivation_error',
  'not_applicable',
]);

const ROW_CODES = new Set(['h', 'd', 'g']);
const COL_CODES = new Set(['c', 'f', 't']);
const SINGLE_REGION_CODES = new Set(['h', 'd', 'g', 'c', 'f', 't', 'r', 's', 'a', 'b', 'n', 'y']);
const ARRAY_NAME_RE = /^[a-z]+$/;

function bigintGcd(a, b) {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

/** Exact arbitrary-precision rational arithmetic (no intermediate floating-point rounding). */
export class Rational {
  constructor(num, den = 1n) {
    if (typeof num !== 'bigint' || typeof den !== 'bigint') {
      throw new TypeError('Rational requires BigInt numerator and denominator');
    }
    if (den === 0n) {
      throw new RangeError('Division by zero');
    }
    const sign = den < 0n ? -1n : 1n;
    const g = bigintGcd(num, den);
    this.num = (num * sign) / g;
    this.den = (den * sign) / g;
  }

  static from(value) {
    if (value instanceof Rational) return value;
    if (typeof value === 'bigint') return new Rational(value, 1n);
    if (typeof value === 'number') {
      if (!Number.isFinite(value)) throw new TypeError(`Non-finite numeric value: ${value}`);
      return Rational.from(String(value));
    }
    if (typeof value === 'string') {
      const s = value.trim();
      if (/^[+-]?\d+$/.test(s)) return new Rational(BigInt(s), 1n);
      const m = s.match(/^([+-]?)(\d+)\.(\d+)$/);
      if (m) {
        const sign = m[1] === '-' ? -1n : 1n;
        const scale = 10n ** BigInt(m[3].length);
        const raw = BigInt(m[2]) * scale + BigInt(m[3]);
        return new Rational(sign * raw, scale);
      }
      const frac = s.match(/^([+-]?\d+)\/(\d+)$/);
      if (frac) return new Rational(BigInt(frac[1]), BigInt(frac[2]));
    }
    throw new TypeError(`Cannot parse exact Rational from ${JSON.stringify(value)}`);
  }

  add(other) {
    const o = Rational.from(other);
    return new Rational(this.num * o.den + o.num * this.den, this.den * o.den);
  }

  sub(other) {
    const o = Rational.from(other);
    return new Rational(this.num * o.den - o.num * this.den, this.den * o.den);
  }

  mul(other) {
    const o = Rational.from(other);
    return new Rational(this.num * o.num, this.den * o.den);
  }

  div(other) {
    const o = Rational.from(other);
    if (o.num === 0n) throw new RangeError('Division by zero');
    return new Rational(this.num * o.den, this.den * o.num);
  }

  abs() {
    return this.num < 0n ? new Rational(-this.num, this.den) : this;
  }

  eq(other) {
    const o = Rational.from(other);
    return this.num === o.num && this.den === o.den;
  }

  lte(other) {
    const o = Rational.from(other);
    return this.num * o.den <= o.num * this.den;
  }

  toString() {
    return this.den === 1n ? this.num.toString() : `${this.num.toString()}/${this.den.toString()}`;
  }
}

export function cell(state, value = null, unit = null, reason = null) {
  if (!VALUE_STATES.includes(state)) {
    throw new TypeError(`Unknown value state: ${state}`);
  }
  return Object.freeze({
    state,
    value: state === 'populated' && value !== null && value !== undefined ? Rational.from(value) : null,
    unit: unit ?? null,
    reason: reason ?? null,
  });
}

export const populated = (value, unit = 'item') => cell('populated', value, unit);
export const emptyCell = () => cell('empty');
export const nullCell = () => cell('null');
export const invalidCell = (reason = 'invalid_input') => cell('invalid', null, null, reason);
export const unavailableCell = (reason = 'empty_input_set') => cell('unavailable', null, null, reason);
export const derivationErrorCell = (reason = 'derivation_error') => cell('derivation_error', null, null, reason);
export const notApplicableCell = (reason = 'operation_none') => cell('not_applicable', null, null, reason);

export function formPresence(form) {
  if (!FORMS.includes(form)) return null;
  const hasGlobal = form === 'full' || form === 'global-only';
  const hasTotal = form === 'full' || form === 'total-only';
  const hasYield = form === 'full';
  return { hasGlobal, hasTotal, hasYield };
}

export function validateArrayName(name) {
  if (typeof name !== 'string' || !ARRAY_NAME_RE.test(name)) {
    return { ok: false, code: 'INVALID_ARRAY_NAME', message: `Array name ${JSON.stringify(name)} must match ^[a-z]+$` };
  }
  return { ok: true, name };
}

export function parseReference(ref, form) {
  const presence = formPresence(form);
  if (!presence) {
    return { ok: false, code: 'INVALID_FORM', message: `Unknown array form ${JSON.stringify(form)}` };
  }
  if (typeof ref !== 'string') {
    return { ok: false, code: 'INVALID_REFERENCE', message: 'Reference must be a string' };
  }
  const parts = ref.split('.');
  if (parts.length < 2 || parts.length > 3) {
    return { ok: false, code: 'INVALID_REFERENCE_SYNTAX', message: `Invalid reference syntax: ${ref}` };
  }
  const nameCheck = validateArrayName(parts[0]);
  if (!nameCheck.ok) return nameCheck;

  if (parts.length === 2) {
    const code = parts[1];
    if (!SINGLE_REGION_CODES.has(code)) {
      return { ok: false, code: 'UNKNOWN_REGION_CODE', message: `Unknown region code ${code}` };
    }
    if (code === 'g' && !presence.hasGlobal) return { ok: false, code: 'ABSENT_REGION_REFERENCE', message: `Region ${code} absent in ${form}` };
    if (code === 't' && !presence.hasTotal) return { ok: false, code: 'ABSENT_REGION_REFERENCE', message: `Region ${code} absent in ${form}` };
    if (code === 'y' && !presence.hasYield) return { ok: false, code: 'ABSENT_REGION_REFERENCE', message: `Region y absent in ${form}` };
    const canonical = code === 'a' ? 'h.c' : code === 'n' ? 'd.f' : code === 'y' ? 'g.t' : code;
    return { ok: true, array: parts[0], kind: 'region', code, canonical };
  }

  const [, rowCode, colCode] = parts;
  if (!ROW_CODES.has(rowCode) || !COL_CODES.has(colCode)) {
    return {
      ok: false,
      code: 'INVALID_INTERSECTION_NOTATION',
      message: `Composite or named codes cannot be used in intersection notation: ${ref}`,
    };
  }
  if (rowCode === 'g' && !presence.hasGlobal) return { ok: false, code: 'ABSENT_REGION_REFERENCE', message: `Row g absent in ${form}` };
  if (colCode === 't' && !presence.hasTotal) return { ok: false, code: 'ABSENT_REGION_REFERENCE', message: `Column t absent in ${form}` };
  return { ok: true, array: parts[0], kind: 'intersection', rowCode, colCode, canonical: `${rowCode}.${colCode}` };
}

export function computeGeometry(form, detailCount, fieldCount) {
  const presence = formPresence(form);
  if (!presence) throw new TypeError(`Unknown form: ${form}`);
  const rows = 1 + detailCount + (presence.hasGlobal ? 1 : 0);
  const cols = 1 + fieldCount + (presence.hasTotal ? 1 : 0);
  const nucleusCells = detailCount * fieldCount;
  const globalFieldCells = presence.hasGlobal ? fieldCount : 0;
  const totalDetailCells = presence.hasTotal ? detailCount : 0;
  const yieldCells = presence.hasYield ? 1 : 0;
  const rootRows = detailCount + (presence.hasGlobal ? 1 : 0);
  const stemCols = fieldCount + (presence.hasTotal ? 1 : 0);
  const bodyCells = rootRows * stemCols;
  const disjointSum = nucleusCells + globalFieldCells + totalDetailCells + yieldCells;
  return {
    form,
    rows,
    cols,
    detailCount,
    fieldCount,
    ...presence,
    nucleusCells,
    globalFieldCells,
    totalDetailCells,
    yieldCells,
    bodyCells,
    disjointPartitionHolds: bodyCells === disjointSum,
    bodyCoincidesWithNucleus: form === 'source-only',
  };
}

export function validateCrossArrayGraph(edges) {
  const adj = new Map();
  for (const [from, to] of edges) {
    if (!adj.has(from)) adj.set(from, []);
    adj.get(from).push(to);
  }
  const state = new Map(); // 0=unvisited, 1=visiting, 2=done
  function dfs(node) {
    state.set(node, 1);
    for (const next of adj.get(node) ?? []) {
      const st = state.get(next) ?? 0;
      if (st === 1) return true;
      if (st === 0 && dfs(next)) return true;
    }
    state.set(node, 2);
    return false;
  }
  for (const node of adj.keys()) {
    if ((state.get(node) ?? 0) === 0 && dfs(node)) {
      return { ok: false, code: 'CROSS_ARRAY_CYCLE', message: 'Feedback cycle detected across SAF arrays' };
    }
  }
  return { ok: true };
}

export function resolveUnitMul(u1, u2) {
  if (!u1 || u1 === 'unitless') return u2 || 'unitless';
  if (!u2 || u2 === 'unitless') return u1;
  // Pattern: `A` * `B/A` => `B`, or `B/A` * `A` => `B`
  const m2 = u2.match(/^([^/]+)\/([^/]+)$/);
  if (m2 && m2[2] === u1) return m2[1];
  const m1 = u1.match(/^([^/]+)\/([^/]+)$/);
  if (m1 && m1[2] === u2) return m1[1];
  return `${u1}*${u2}`;
}

export function compareQuantities(a, b, tolerance = { kind: 'exact' }) {
  if (a.state !== 'populated' || b.state !== 'populated') {
    return { ok: false, code: 'NON_POPULATED_COMPARISON', match: false };
  }
  if (a.unit !== b.unit) {
    return { ok: false, code: 'INCOMPATIBLE_UNITS', match: false };
  }
  const tol = tolerance ?? { kind: 'exact' };
  if (tol.kind === 'exact') {
    return { ok: true, match: a.value.eq(b.value), storedUnchanged: true };
  }
  if (tol.kind === 'absolute') {
    if (tol.unit && tol.unit !== a.unit) {
      return { ok: false, code: 'INCOMPATIBLE_UNITS', match: false };
    }
    const eps = Rational.from(tol.value);
    if (eps.num < 0n) {
      return { ok: false, code: 'INVALID_TOLERANCE', match: false };
    }
    const diff = a.value.sub(b.value).abs();
    return { ok: true, match: diff.lte(eps), storedUnchanged: true };
  }
  if (tol.kind === 'relative') {
    if (!tol.referenceScale || !tol.nearZeroRule) {
      return {
        ok: false,
        code: 'INCOMPLETE_RELATIVE_TOLERANCE',
        match: false,
        message: 'Relative tolerance requires explicit referenceScale and nearZeroRule',
      };
    }
    const scale = Rational.from(tol.referenceScale);
    const ratio = Rational.from(tol.value);
    const diff = a.value.sub(b.value).abs();
    return { ok: true, match: diff.lte(scale.mul(ratio)), storedUnchanged: true };
  }
  return { ok: false, code: 'INVALID_TOLERANCE', match: false };
}

function reject(code, message) {
  return { ok: false, status: 'REJECT', code, message };
}

function effectivePolicy(override, arrPolicy, profilePolicy) {
  return override ?? arrPolicy ?? profilePolicy ?? null;
}

function validateProfileConstraints(profile) {
  if (!profile) return null;
  if (profile.allowGlobalReadsTotal || profile.allowTotalReadsGlobal || profile.allowReadYield) {
    return reject('PROFILE_CANNOT_OVERRIDE_CORE', 'Configurable profile cannot override essential dependency rules (I9/D3)');
  }
  if (profile.omitFieldRegion || profile.allowZeroFields) {
    return reject('PROFILE_CANNOT_OVERRIDE_CORE', 'Configurable profile cannot remove required Field region (I9)');
  }
  return null;
}

function validateArrayStructureAndContracts(spec) {
  const profErr = validateProfileConstraints(spec.profile);
  if (profErr) return profErr;

  const nameRes = validateArrayName(spec.name);
  if (!nameRes.ok) return reject(nameRes.code, nameRes.message);

  const presence = formPresence(spec.form);
  if (!presence) return reject('INVALID_FORM', `Unknown form: ${spec.form}`);

  if (spec.headerRows !== undefined && spec.headerRows !== 1) {
    return reject('INVALID_HEADER_COUNT', 'SAF requires exactly one logical Header row (§3-4)');
  }
  if (spec.conditionCols !== undefined && spec.conditionCols !== 1) {
    return reject('INVALID_CONDITION_COUNT', 'SAF requires exactly one Condition column (§3-4)');
  }
  if (!Array.isArray(spec.fields) || spec.fields.length < 1) {
    return reject('ZERO_FIELDS', 'SAF requires one or more Field columns (§4)');
  }
  if (spec.globalPosition === 'before-detail') {
    return reject('INVALID_REGION_ORDER', 'Global row must occupy bottom-most position after Detail (§4)');
  }
  if (presence.hasTotal && spec.omitTotalRegion) {
    return reject('FORM_STRUCTURE_MISMATCH', 'Full/Total-only form cannot omit Total region (§4)');
  }
  if (presence.hasGlobal && spec.omitGlobalRegion) {
    return reject('FORM_STRUCTURE_MISMATCH', 'Full/Global-only form cannot omit Global region (§4)');
  }

  const fieldIds = new Set();
  for (const f of spec.fields) {
    if (!f || typeof f.id !== 'string' || !f.id.trim()) {
      return reject('INVALID_FIELD_ID', 'Field must declare a non-empty stable id (§5)');
    }
    if (fieldIds.has(f.id)) {
      return reject('DUPLICATE_FIELD_ID', `Duplicate Field identifier: ${f.id} (§5)`);
    }
    fieldIds.add(f.id);
  }

  // Validate declared references against absent regions and forbidden edges (D1-D5)
  for (const ref of spec.references ?? []) {
    const parsed = parseReference(ref, spec.form);
    if (!parsed.ok) return reject(parsed.code, parsed.message);
  }

  if (presence.hasGlobal) {
    for (const f of spec.fields) {
      const gc = f.global;
      if (!gc || !gc.operation) {
        return reject('MISSING_GLOBAL_CONTRACT', `Missing Global operation for Field ${f.id} (§7, I7-I8)`);
      }
      if (gc.operation === 'NONE') continue;
      for (const dep of gc.dependsOnRegions ?? []) {
        if (dep === 'total' || dep === 't' || dep === 'yield' || dep === 'y') {
          return reject('FORBIDDEN_DEPENDENCY', `Global cannot depend on ${dep} (D3/D4)`);
        }
        if (dep === 'derived_same_array') {
          return reject('FORBIDDEN_SAME_ARRAY_DERIVED', 'Derived-on-derived computation requires a second SAF array (D5)');
        }
      }
      const declared = new Set(gc.inputs ?? []);
      for (const used of gc.usedFields ?? gc.inputs ?? []) {
        if (!fieldIds.has(used)) return reject('UNKNOWN_FIELD_INPUT', `Unknown input Field ${used}`);
        if (!declared.has(used)) {
          return reject('UNDECLARED_NUMERICAL_INPUT', `Global for ${f.id} uses undeclared Field ${used} (§7)`);
        }
      }
    }
  }

  if (presence.hasTotal) {
    const tc = spec.total;
    if (!tc || !tc.operation) {
      return reject('MISSING_TOTAL_CONTRACT', 'Total region requires an explicit contract (§7)');
    }
    for (const dep of tc.dependsOnRegions ?? []) {
      if (dep === 'global' || dep === 'g' || dep === 'yield' || dep === 'y') {
        return reject('FORBIDDEN_DEPENDENCY', `Total cannot depend on ${dep} (D3/D4)`);
      }
      if (dep === 'other_detail_row') {
        return reject('CROSS_ROW_TOTAL_DEPENDENCY', 'Total numerical inputs must remain within its own Detail row (D2)');
      }
      if (dep === 'derived_same_array') {
        return reject('FORBIDDEN_SAME_ARRAY_DERIVED', 'Derived-on-derived share requires a second SAF array (D5)');
      }
    }
    for (const ov of Object.values(spec.totalOverrides ?? {})) {
      for (const dep of ov.dependsOnRegions ?? []) {
        if (dep === 'global' || dep === 'g' || dep === 'yield' || dep === 'y') {
          return reject('FORBIDDEN_DEPENDENCY', `Total override cannot depend on ${dep} (D3/D4)`);
        }
        if (dep === 'other_detail_row') {
          return reject('CROSS_ROW_TOTAL_DEPENDENCY', 'Total override cannot reference another Detail row (D2)');
        }
        if (dep === 'derived_same_array') {
          return reject('FORBIDDEN_SAME_ARRAY_DERIVED', 'Derived-on-derived share requires a second SAF array (D5)');
        }
      }
    }
  }

  if (presence.hasYield) {
    const yc = spec.yield;
    if (!yc || !yc.operation) {
      return reject('MISSING_YIELD_CONTRACT', 'Full array requires an explicit Yield derivation (§8)');
    }
    if (yc.operation === 'NONE') {
      return reject('YIELD_NONE_PROHIBITED', 'Yield operation NONE is prohibited in v0.5.0 (T01, §8)');
    }
    if (yc.mode === 'consolidation') {
      const hasAgree = Boolean(yc.agreementPolicy ?? spec.profile?.consolidationAgreementPolicy);
      const hasMismatch = Boolean(yc.mismatchPolicy ?? spec.profile?.consolidationMismatchPolicy);
      if (!hasAgree || !hasMismatch) {
        return reject('INCOMPLETE_CONSOLIDATION_POLICY', 'Consolidation requires explicit agreement and mismatch policies (§8-9)');
      }
    }
  }

  if (spec.tolerance?.kind === 'relative' && (!spec.tolerance.referenceScale || !spec.tolerance.nearZeroRule)) {
    return reject('INCOMPLETE_RELATIVE_TOLERANCE', 'Relative tolerance requires referenceScale and nearZeroRule (§9)');
  }

  return null;
}

function reduceSeries(op, cells, policies) {
  const emptyCellPolicy = policies.emptyCellPolicy;
  const emptyInputPolicy = policies.emptyInputPolicy;
  const errorPolicy = policies.errorPolicy ?? 'strict';

  const vals = [];
  let unit = null;

  for (const c of cells) {
    if (c.state === 'not_applicable') continue;
    if (c.state === 'derivation_error' || c.state === 'invalid') {
      if (errorPolicy === 'skip') continue;
      return derivationErrorCell(c.reason ?? 'input_error');
    }
    if (c.state === 'empty' || c.state === 'null') {
      if (emptyCellPolicy === 'skip') continue;
      if (emptyCellPolicy === 'zero') {
        vals.push(Rational.from(0n));
        if (c.unit && unit === null) unit = c.unit;
        continue;
      }
      if (emptyCellPolicy === 'propagate') return emptyCell();
      if (emptyCellPolicy === 'error') return derivationErrorCell('empty_cell_error');
      return { reject: reject('MISSING_EMPTY_CELL_POLICY', 'Empty cell encountered with no declared empty-cell policy (§9)') };
    }
    if (c.state === 'unavailable') {
      return unavailableCell(c.reason ?? 'input_unavailable');
    }
    if (c.state === 'populated') {
      if (unit !== null && c.unit !== null && c.unit !== unit) {
        return { reject: reject('INCOMPATIBLE_UNITS', `Cannot combine ${unit} and ${c.unit} without declared conversion (§9)`) };
      }
      if (unit === null && c.unit !== null) unit = c.unit;
      vals.push(c.value);
    }
  }

  if (vals.length === 0) {
    if (emptyInputPolicy === 'unavailable') return unavailableCell('empty_input_set');
    if (emptyInputPolicy === 'zero') return populated(0n, policies.outputUnit ?? unit ?? 'item');
    if (emptyInputPolicy === 'error') return derivationErrorCell('empty_input_error');
    return { reject: reject('MISSING_EMPTY_INPUT_POLICY', `${op} over empty input set requires explicit empty-input policy (§7, §9)`) };
  }

  if (op === 'COUNT') {
    return populated(BigInt(vals.length), policies.outputUnit ?? 'count');
  }
  let sum = Rational.from(0n);
  for (const v of vals) sum = sum.add(v);
  if (op === 'SUM') {
    return populated(sum, policies.outputUnit ?? unit ?? 'item');
  }
  if (op === 'AVG') {
    return populated(sum.div(BigInt(vals.length)), policies.outputUnit ?? unit ?? 'item');
  }
  return { reject: reject('UNSUPPORTED_OPERATION', `Unsupported reduction operation ${op}`) };
}

// Applies the declared empty-cell policy (§9) to one populated, empty or null operand of a row expression.
// Returns { cell } to compute with, or { result } that ends the expression.
function resolveOperand(cell, unit, emptyCellPolicy, reason) {
  if (cell.state === 'populated') return { cell };
  if (emptyCellPolicy === 'propagate') return { result: emptyCell() };
  if (emptyCellPolicy === 'zero') return { cell: populated(0n, cell.unit ?? unit) };
  if (emptyCellPolicy === 'error') return { result: derivationErrorCell('empty_cell_error') };
  if (!emptyCellPolicy) {
    return { result: { reject: reject('MISSING_EMPTY_CELL_POLICY', 'Empty cell encountered with no declared empty-cell policy (§9)') } };
  }
  // §9 does not define skip for an expression that is not a reduction: report an error, do not guess.
  return { result: derivationErrorCell(reason) };
}

function evalRowExpr(contract, rowCells, fieldUnits, policies) {
  const op = contract.operation;
  if (op === 'NONE') return notApplicableCell('operation_none');

  if (op === 'SUM' || op === 'AVG' || op === 'COUNT') {
    const selected = (contract.inputs ?? []).map((fid) => rowCells[fid]);
    return reduceSeries(op, selected, { ...policies, outputUnit: contract.outputUnit });
  }

  if (op !== 'MUL' && op !== 'SUB' && op !== 'DIV') {
    return { reject: reject('UNSUPPORTED_OPERATION', `Unsupported row operation ${op}`) };
  }
  const [aId, bId] = contract.inputs ?? [];
  const constant = op === 'MUL' && contract.constant !== undefined;
  const second = constant ? populated(contract.constant, contract.constantUnit ?? 'unitless') : rowCells[bId];
  const reason = `non_populated_${op.toLowerCase()}`;
  // An error in either operand is reported first, so that an empty cell never hides it.
  const usable = (c) => c.state === 'populated' || c.state === 'empty' || c.state === 'null';
  if (!usable(rowCells[aId]) || !usable(second)) return derivationErrorCell(reason);
  const left = resolveOperand(rowCells[aId], fieldUnits[aId], policies.emptyCellPolicy, reason);
  if (left.result) return left.result;
  const right = resolveOperand(second, fieldUnits[bId], policies.emptyCellPolicy, reason);
  if (right.result) return right.result;
  const a = left.cell;
  const b = right.cell;

  if (op === 'MUL') {
    const outUnit = contract.outputUnit ?? resolveUnitMul(a.unit ?? fieldUnits[aId], b.unit ?? fieldUnits[bId]);
    return populated(a.value.mul(b.value), outUnit);
  }

  if (op === 'SUB') {
    if (a.unit !== b.unit) return { reject: reject('INCOMPATIBLE_UNITS', `Cannot subtract ${b.unit} from ${a.unit}`) };
    return populated(a.value.sub(b.value), contract.outputUnit ?? a.unit);
  }

  if (b.value.num === 0n) return derivationErrorCell('division_by_zero');
  return populated(a.value.div(b.value), contract.outputUnit ?? 'unitless');
}

export function evaluateArray(spec) {
  const structErr = validateArrayStructureAndContracts(spec);
  if (structErr) return structErr;

  const presence = formPresence(spec.form);
  const rows = spec.rows ?? [];
  const geometry = computeGeometry(spec.form, rows.length, spec.fields.length);
  const fieldUnits = Object.fromEntries(spec.fields.map((f) => [f.id, f.unit ?? 'item']));

  const normalizedRows = rows.map((r) => {
    const out = {};
    for (const f of spec.fields) {
      const raw = r.values?.[f.id];
      out[f.id] = raw && typeof raw === 'object' && 'state' in raw ? raw : populated(raw, f.unit ?? 'item');
    }
    return { label: r.label, eligible: r.eligible !== false, values: out };
  });

  const eligibleRows = normalizedRows.filter((r) => r.eligible);
  const globals = {};
  const totals = [];

  if (presence.hasGlobal) {
    for (const f of spec.fields) {
      const gc = f.global;
      if (gc.operation === 'NONE') {
        globals[f.id] = notApplicableCell('operation_none');
        continue;
      }
      const series = [];
      for (const row of eligibleRows) {
        for (const inField of gc.inputs ?? [f.id]) {
          series.push(row.values[inField]);
        }
      }
      const res = reduceSeries(gc.operation, series, {
        emptyCellPolicy: effectivePolicy(gc.emptyCellPolicy, spec.emptyCellPolicy, spec.profile?.emptyCellPolicy),
        emptyInputPolicy: effectivePolicy(gc.emptyInputPolicy, spec.emptyInputPolicy, spec.profile?.emptyInputPolicy),
        errorPolicy: effectivePolicy(gc.errorPolicy, spec.errorPolicy, spec.profile?.errorPolicy),
        outputUnit: gc.outputUnit ?? f.unit,
      });
      if (res && res.reject) return res.reject;
      globals[f.id] = res;
    }
  }

  if (presence.hasTotal) {
    for (let i = 0; i < normalizedRows.length; i++) {
      const row = normalizedRows[i];
      const ov = spec.totalOverrides?.[i] ?? spec.totalOverrides?.[row.label];
      const tc = ov ? { ...spec.total, ...ov } : spec.total;
      const res = evalRowExpr(tc, row.values, fieldUnits, {
        emptyCellPolicy: effectivePolicy(tc.emptyCellPolicy, spec.emptyCellPolicy, spec.profile?.emptyCellPolicy),
        emptyInputPolicy: effectivePolicy(tc.emptyInputPolicy, spec.emptyInputPolicy, spec.profile?.emptyInputPolicy),
        errorPolicy: effectivePolicy(tc.errorPolicy, spec.errorPolicy, spec.profile?.errorPolicy),
      });
      if (res && res.reject) return res.reject;
      totals.push(res);
    }
  }

  let yieldResult = null;
  if (presence.hasYield) {
    const yc = spec.yield;
    const yPolicies = {
      emptyCellPolicy: effectivePolicy(yc.emptyCellPolicy, spec.emptyCellPolicy, spec.profile?.emptyCellPolicy),
      emptyInputPolicy: effectivePolicy(yc.emptyInputPolicy, spec.emptyInputPolicy, spec.profile?.emptyInputPolicy),
      errorPolicy: effectivePolicy(yc.errorPolicy, spec.errorPolicy, spec.profile?.errorPolicy),
      outputUnit: yc.outputUnit,
    };

    if (yc.mode === 'nucleus-wide') {
      const series = [];
      for (const row of eligibleRows) {
        for (const fid of yc.inputs ?? spec.fields.map((f) => f.id)) {
          series.push(row.values[fid]);
        }
      }
      const res = reduceSeries(yc.operation, series, yPolicies);
      if (res && res.reject) return res.reject;
      yieldResult = res;
    } else if (yc.mode === 'global-total') {
      const src = yc.source ?? 'total';
      const series =
        src === 'global'
          ? (yc.inputs ?? spec.fields.map((f) => f.id)).map((fid) => globals[fid])
          : totals.filter((c) => c.state !== 'not_applicable');
      const res = reduceSeries(yc.operation, series, yPolicies);
      if (res && res.reject) return res.reject;
      yieldResult = res;
    } else if (yc.mode === 'consolidation') {
      const gInputs = (yc.globalInputs ?? spec.fields.map((f) => f.id)).map((fid) => globals[fid]);
      const tInputs = (yc.overrideTotals ?? totals).filter((c) => c.state !== 'not_applicable');
      const sumG = reduceSeries('SUM', gInputs, yPolicies);
      if (sumG && sumG.reject) return sumG.reject;
      const sumT = reduceSeries('SUM', tInputs, yPolicies);
      if (sumT && sumT.reject) return sumT.reject;
      const cmp = compareQuantities(sumG, sumT, yc.tolerance ?? spec.tolerance ?? { kind: 'exact' });
      if (!cmp.ok) return reject(cmp.code, cmp.message ?? 'Consolidation comparison failed');
      yieldResult = cmp.match ? sumG : derivationErrorCell('consolidation_mismatch');
    } else {
      return reject('UNKNOWN_YIELD_MODE', `Unknown Yield mode ${yc.mode}`);
    }
  }

  // Additive cross-foot applicability & check (v0.5.0 T02, §10)
  let crossFoot = { status: 'NOT_APPLICABLE', reason: 'not_full_form' };
  if (presence.hasYield) {
    const allFields = spec.fields.map((f) => f.id);
    const allGlobalSumSingle = spec.fields.every(
      (f) => f.global?.operation === 'SUM' && JSON.stringify(f.global.inputs ?? [f.id]) === JSON.stringify([f.id])
    );
    const totalEquivalent =
      spec.total?.operation === 'SUM' &&
      JSON.stringify(spec.total.inputs ?? []) === JSON.stringify(allFields) &&
      Object.values(spec.totalOverrides ?? {}).every(
        (ov) => ov.operation === 'SUM' && JSON.stringify(ov.inputs ?? []) === JSON.stringify(allFields)
      );
    const globalUnits = new Set(spec.fields.map((f) => f.global?.outputUnit ?? f.unit ?? 'item'));
    const totalUnit = spec.total?.outputUnit ?? spec.fields[0]?.unit ?? 'item';
    const compatibleUnits = globalUnits.size === 1 && globalUnits.has(totalUnit);

    if (!allGlobalSumSingle || !totalEquivalent) {
      crossFoot = { status: 'NOT_APPLICABLE', reason: 'non_equivalent_contributions_or_overrides' };
    } else if (!compatibleUnits) {
      crossFoot = { status: 'NOT_APPLICABLE', reason: 'incompatible_directional_units' };
    } else {
      const gSum = reduceSeries('SUM', allFields.map((fid) => globals[fid]), {
        emptyCellPolicy: effectivePolicy(null, spec.emptyCellPolicy, spec.profile?.emptyCellPolicy),
        emptyInputPolicy: effectivePolicy(null, spec.emptyInputPolicy, spec.profile?.emptyInputPolicy),
        outputUnit: totalUnit,
      });
      const tSeries = (spec.candidateTotals ?? totals).filter((c) => c.state !== 'not_applicable');
      const tSum = reduceSeries('SUM', tSeries, {
        emptyCellPolicy: effectivePolicy(null, spec.emptyCellPolicy, spec.profile?.emptyCellPolicy),
        emptyInputPolicy: effectivePolicy(null, spec.emptyInputPolicy, spec.profile?.emptyInputPolicy),
        outputUnit: totalUnit,
      });
      if (gSum?.reject) return gSum.reject;
      if (tSum?.reject) return tSum.reject;
      if (gSum.state !== 'populated' || tSum.state !== 'populated') {
        crossFoot = {
          status: 'NOT_APPLICABLE',
          reason: 'non_populated_directional_summary',
          globalSum: gSum,
          totalSum: tSum,
        };
      } else {
        const cmp = compareQuantities(gSum, tSum, spec.tolerance ?? { kind: 'exact' });
        if (!cmp.ok) return reject(cmp.code, cmp.message ?? 'Cross-foot comparison invalid');
        crossFoot = {
          status: cmp.match ? 'PASS' : 'FAIL',
          globalSum: gSum,
          totalSum: tSum,
        };
      }
    }
  }

  return {
    ok: true,
    status: 'OK',
    geometry,
    globals: presence.hasGlobal ? globals : null,
    totals: presence.hasTotal ? totals : null,
    yield: yieldResult,
    crossFoot,
  };
}
