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
