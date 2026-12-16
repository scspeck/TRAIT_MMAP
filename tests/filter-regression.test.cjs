// Run from repository root: node --test tests/filter-regression.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
function extract(name, next) {
  const start = html.indexOf('function ' + name + '(');
  const end = html.indexOf('function ' + next + '(', start + 1);
  assert.ok(start >= 0 && end > start);
  return html.slice(start, end);
}
function fixture() {
  const input = value => ({value});
  const numeric = {type:'numeric',field:'mass',exactInput:input(''),minInput:input('10'),maxInput:input(''),missingCheck:{checked:false}};
  const controls = {yearMin:input('2000'),yearMax:input('2020'),includeUnknownYear:{checked:true}};
  const state = {rows:[{mass:'12 g'},{mass:''},{mass:'5'},{mass:'15'}],coreFilters:new Map(),traitFilters:new Map([['mass',numeric]]),mappings:{date:'date'},yearExtent:[2000,2020]};
  const records = [2000,2010,2020,null].map((year,rowIndex)=>({year,rowIndex}));
  const ctx = vm.createContext({state,$:id=>controls[id]});
  vm.runInContext(extract('parseFinite','parseYear')+extract('compileFilterPlan','recordPasses'),ctx);
  return {numeric,controls,matching:()=>records.filter(r=>ctx.recordPassesCompiled(r,ctx.compileFilterPlan())).map(r=>r.rowIndex)};
}
test('active numeric filter excludes missing by default',()=>{const f=fixture();assert.deepEqual(f.matching(),[0,3]);});
test('missing checkbox includes missing but not out-of-range values',()=>{const f=fixture();f.numeric.missingCheck.checked=true;assert.deepEqual(f.matching(),[0,1,3]);});
test('missing checkbox alone does not activate numeric filter',()=>{const f=fixture();f.numeric.minInput.value='';f.numeric.missingCheck.checked=true;assert.deepEqual(f.matching(),[0,1,2,3]);});
test('unknown year exclusion works at full range',()=>{const f=fixture();f.controls.includeUnknownYear.checked=false;assert.deepEqual(f.matching(),[0]);});
test('restricted year range can include unknown years',()=>{const f=fixture();f.controls.yearMin.value='2005';assert.deepEqual(f.matching(),[3]);});
test('combined numeric and year filters retain AND semantics',()=>{const f=fixture();f.numeric.missingCheck.checked=true;f.controls.yearMin.value='2005';f.controls.includeUnknownYear.checked=false;assert.deepEqual(f.matching(),[1]);});

// ============================================================
// AUD-002 and AUD-003: Numeric and coordinate parsing, Implemented; validation pending
// ============================================================

function parserFixture() {
  const ctx = vm.createContext({});

  vm.runInContext(
    extract('parseFinite', 'parseYear'),
    ctx
  );

  return ctx;
}

// AUD-002: Valid biological measurements

test('AUD-002: valid numeric measurements are accepted', () => {
  const ctx = parserFixture();

  const cases = [
    ['23.4', 23.4],
    ['23.4 g', 23.4],
    ['151 mm', 151],
    ['1,250', 1250],
    ['1,250.5', 1250.5],
    ['-12.5', -12.5],
    ['1.2e3', 1200],
    ['0', 0],
    ['0.0', 0],
    ['.5', 0.5],
    [' 25 ', 25],
    ['25 MG', 25],
    [25, 25]
  ];

  for (const [raw, expected] of cases) {
    assert.equal(ctx.parseFinite(raw), expected, String(raw));
  }
});

// AUD-002: Ambiguous biological measurements

test('AUD-002: ambiguous measurements are rejected', () => {
  const ctx = parserFixture();

  const cases = [
    '20-30 g',
    '>50',
    '<10',
    '12 ± 2',
    'approximately 25 g',
    'unknown 123',
    '12.5,13.5',
    '1,2',
    '12 g 3 mg',
    '0x10',
    'Infinity',
    '1e309',
    'NA',
    'unknown',
    '',
    ' ',
    null,
    undefined
  ];

  for (const raw of cases) {
    assert.equal(ctx.parseFinite(raw), null, String(raw));
  }
});

// AUD-003: Valid geographic coordinates

test('AUD-003: valid decimal coordinates are accepted', () => {
  const ctx = parserFixture();

  const cases = [
    ['39.1', 'lat', 39.1],
    ['-96.5', 'lon', -96.5],
    ['0', 'lat', 0],
    ['0', 'lon', 0],
    ['-90', 'lat', -90],
    ['90', 'lat', 90],
    ['-180', 'lon', -180],
    ['180', 'lon', 180],
    [' 39.1 ', 'lat', 39.1],
    ['+39.1', 'lat', 39.1],
    ['3.91e1', 'lat', 39.1],
    [-96.5, 'lon', -96.5]
  ];

  for (const [raw, axis, expected] of cases) {
    assert.equal(
      ctx.parseCoordinate(raw, axis),
      expected,
      String(raw)
    );
  }
});

// AUD-003: Malformed or ambiguous coordinates

test('AUD-003: ambiguous coordinates are rejected', () => {
  const ctx = parserFixture();

  const cases = [
    '96.5 W',
    '39.1 N',
    '39.1 degrees',
    '39.1-39.2',
    '39,1',
    '39° 6′',
    '0x10',
    'Infinity',
    '1e309',
    'NA',
    '',
    ' ',
    null,
    undefined
  ];

  for (const raw of cases) {
    for (const axis of ['lat', 'lon']) {
      assert.equal(
        ctx.parseCoordinate(raw, axis),
        null,
        String(raw)
      );
    }
  }
});

// AUD-003: Geographic boundaries

test('AUD-003: out-of-bounds coordinates are rejected', () => {
  const ctx = parserFixture();

  assert.equal(ctx.parseCoordinate('90.1', 'lat'), null);
  assert.equal(ctx.parseCoordinate('-90.1', 'lat'), null);
  assert.equal(ctx.parseCoordinate('180.1', 'lon'), null);
  assert.equal(ctx.parseCoordinate('-180.1', 'lon'), null);
  assert.equal(ctx.parseCoordinate('39.1', 'invalid'), null);
});
