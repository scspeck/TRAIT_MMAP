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

// ============================================================
// AUD-005: Non-destructive dataset exports
// ============================================================

function exportFixture() {
  const rows = [
    {
      specimen_id: 'T001',
      latitude: '39.100',
      longitude: '-96.500',
      mass: '25 g',
      trait_mmap_year: '1995',
      trait_mmap_selected: 'original_A'
    },
    {
      specimen_id: 'T002',
      latitude: '39.200',
      longitude: '-96.600',
      mass: '20-30 g',
      trait_mmap_year: '1996',
      trait_mmap_selected: 'original_B'
    },
    {
      specimen_id: 'T003',
      latitude: '39.300',
      longitude: '-96.700',
      mass: '12 ± 2',
      trait_mmap_year: '1997',
      trait_mmap_selected: 'original_C'
    }
  ];

  const records = [
    { rowIndex: 0, lat: 39.1, lon: -96.5, year: 2020 },
    { rowIndex: 1, lat: 39.2, lon: -96.6, year: 2021 },
    { rowIndex: 2, lat: 39.3, lon: -96.7, year: 2022 }
  ];

  const state = {
    rows,
    records,
    fileName: 'validation.csv',
    selected: new Set([1]),
    visible: new Set([0, 1, 2]),
    recordByRowIndex: new Map(
      records.map(r => [r.rowIndex, r])
    )
  };

  let csvResult;
  let geoJSONResult;

  const ctx = vm.createContext({
    state,

    csvDownload: (data, filename) => {
      csvResult = {
        rows: JSON.parse(JSON.stringify(data)),
        filename
      };
    },

    safeFileStem: name => name.replace(/\.[^.]+$/, ''),

    activeFilterDescriptions: () => ['Validation filter'],

    Blob: class {
      constructor(parts) {
        geoJSONResult = JSON.parse(parts.join(''));
      }
    },

    URL: {
      createObjectURL: () => 'blob:validation',
      revokeObjectURL: () => {}
    },

    document: {
      createElement: () => ({
        click: () => {},
        remove: () => {}
      }),

      body: {
        appendChild: () => {}
      }
    },

    setTimeout: () => {}
  });

  vm.runInContext(
    extract('exportRows', 'downloadFilteredGeoJSON'),
    ctx
  );

  return {
    ctx,
    rows,
    state,
    csv: () => csvResult,
    geoJSON: () => geoJSONResult
  };
}


// Test 1: CSV preserves all original attributes

test('AUD-005: CSV preserves original attributes', () => {
  const f = exportFixture();

  f.ctx.exportRows(
    f.state.visible,
    'trait_mmap_filtered'
  );

  assert.deepEqual(f.csv().rows, f.rows);
});


// Test 2: CSV exports only requested records

test('AUD-005: CSV exports only selected records', () => {
  const f = exportFixture();

  f.ctx.exportRows(
    f.state.selected,
    'trait_mmap_selected'
  );

  assert.equal(f.csv().rows.length, 1);
  assert.deepEqual(f.csv().rows[0], f.rows[1]);
});


// Test 3: GeoJSON preserves original attributes

test('AUD-005: GeoJSON preserves original properties', () => {
  const f = exportFixture();

  f.ctx.geoJSONDownload(
    f.state.visible,
    'trait_mmap_filtered'
  );

  const result = f.geoJSON();

  assert.equal(result.features.length, 3);

  assert.deepEqual(
    result.features.map(feature => feature.properties),
    f.rows
  );
});


// Test 4: GeoJSON geometry and collection metadata

test('AUD-005: GeoJSON retains geometry and collection metadata', () => {
  const f = exportFixture();

  f.ctx.geoJSONDownload(
    f.state.selected,
    'trait_mmap_selected'
  );

  const result = f.geoJSON();

  assert.equal(result.type, 'FeatureCollection');
  assert.equal(result.features.length, 1);

  assert.deepEqual(result.features[0].geometry, {
    type: 'Point',
    coordinates: [-96.6, 39.2]
  });

  assert.deepEqual(
    result.features[0].properties,
    f.rows[1]
  );

  assert.equal(result.trait_mmap.original_rows, 3);
  assert.equal(result.trait_mmap.mappable_rows, 3);
  assert.equal(result.trait_mmap.exported_records, 1);
  assert.equal(result.trait_mmap.source_file, 'validation.csv');

  assert.deepEqual(
    result.trait_mmap.filters,
    ['Validation filter']
  );
});


// Test 5: Exporting does not modify source records

test('AUD-005: exports do not mutate source records', () => {
  const f = exportFixture();

  const original = JSON.stringify(f.rows);

  f.ctx.exportRows(
    f.state.visible,
    'trait_mmap_filtered'
  );

  f.ctx.geoJSONDownload(
    f.state.visible,
    'trait_mmap_filtered'
  );

  f.ctx.exportRows(
    f.state.selected,
    'trait_mmap_selected'
  );

  f.ctx.geoJSONDownload(
    f.state.selected,
    'trait_mmap_selected'
  );

  assert.equal(JSON.stringify(f.rows), original);
});

// ============================================================
// AUD-006: Persistent spatial selection
// ============================================================

function selectionFixture() {
  const state = {
    selected: new Set([0, 1, 2, 3]),
    visible: new Set([0, 2, 4])
  };

  const ctx = vm.createContext({ state });

  vm.runInContext(
    extract('getActiveSelection', 'updateSelectionCount'),
    ctx
  );

  return {
    state,
    active: () => Array.from(ctx.getActiveSelection())
  };
}


// Test 1: Only selected records matching filters are active.

test('AUD-006: selection respects active filters', () => {
  const f = selectionFixture();

  assert.deepEqual(f.active(), [0, 2]);
});


// Test 2: Filtering does not destroy the stored selection.

test('AUD-006: stored selection persists after filtering', () => {
  const f = selectionFixture();

  f.active();

  assert.deepEqual(
    Array.from(f.state.selected),
    [0, 1, 2, 3]
  );
});


// Test 3: Removing filters restores selected records.

test('AUD-006: relaxing filters restores active selection', () => {
  const f = selectionFixture();

  f.state.visible = new Set([0, 1, 2, 3, 4]);

  assert.deepEqual(f.active(), [0, 1, 2, 3]);
});


// Test 4: No selected records match current filters.

test('AUD-006: entirely excluded selection returns no records', () => {
  const f = selectionFixture();

  f.state.visible = new Set([4, 5]);

  assert.deepEqual(f.active(), []);
});


// Test 5: Clearing the selection removes all active records.

test('AUD-006: clearing selection removes stored records', () => {
  const f = selectionFixture();

  f.state.selected.clear();

  assert.deepEqual(f.active(), []);
});


// Test 6: Visible but unselected records are excluded.

test('AUD-006: unselected visible records are not exported', () => {
  const f = selectionFixture();

  f.state.visible = new Set([0, 4, 5, 6]);

  assert.deepEqual(f.active(), [0]);
});

// ---------------------------------------------------------------------------
// AUD-007: Dataset reset and state isolation
// ---------------------------------------------------------------------------

function resetFixture() {
  const state = {
    fileName: "dataset_A.csv",
    headers: ["species", "mass"],
    rows: [{ species: "Sigmodon hispidus" }],
    records: [{ rowIndex: 0 }],
    mappings: { scientific: "species" },
    traitDefs: [{ field: "mass" }],
    traitFilters: new Map([["mass", {}]]),
    coreFilters: new Map([["species", {}]]),
    selected: new Set([0]),
    visible: new Set([0]),
    filteredRecords: [{ rowIndex: 0 }],
    recordByRowIndex: new Map([[0, {}]]),
    markers: new Map([[0, {}]]),
    invalidCoordinateRows: [1],
    yearExtent: [2020, 2025]
  };

  const elements = new Map();
  const cancelledTimers = [];
  const calls = [];

  const $ = id => {
    if (!elements.has(id)) {
      elements.set(id, {
        textContent: "previous dataset",
        innerHTML: "previous controls",
        title: "previous selection",
        checked: true,
        classList: {
          add: name => calls.push(`${id}:${name}`)
        }
      });
    }
    return elements.get(id);
  };

  const layer = name => ({
    clearLayers: () => calls.push(`${name}:clear`)
  });

  const heatLayer = {
    setLatLngs: points => {
      calls.push(`heat:${points.length}`);
    }
  };

  const ctx = vm.createContext({
    state,
    $,
    filterRenderTimer: 101,
    viewportRenderTimer: 102,
    lastFilterMs: 50,
    lastEvaluatedCount: 100,
    lastMatchedCount: 25,
    clearTimeout: timer => cancelledTimers.push(timer),
    cluster: layer("cluster"),
    plainPoints: layer("plain"),
    drawnItems: layer("drawn"),
    heatLayer,
    map: {
      closePopup: () => calls.push("popup:close"),
      hasLayer: layer => layer === heatLayer,
      removeLayer: () => calls.push("heat:remove")
    }
  });

  vm.runInContext(
    extract("resetDataState", "fillColumnSelect"),
    ctx
  );

  return {
    state,
    ctx,
    $,
    calls,
    cancelledTimers,
    reset: () => ctx.resetDataState()
  };
}

test("AUD-007: uploaded dataset and mappings are cleared", () => {
  const f = resetFixture();
  f.reset();

  assert.equal(f.state.fileName, "");
  assert.equal(f.state.headers.length, 0);
  assert.equal(f.state.rows.length, 0);
  assert.equal(f.state.records.length, 0);
  assert.equal(Object.keys(f.state.mappings).length, 0);
  assert.equal(f.state.traitDefs.length, 0);
});

test("AUD-007: filters and selections are cleared", () => {
  const f = resetFixture();
  f.reset();

  assert.equal(f.state.traitFilters.size, 0);
  assert.equal(f.state.coreFilters.size, 0);
  assert.equal(f.state.selected.size, 0);
  assert.equal(f.state.visible.size, 0);
});

test("AUD-007: derived record caches are cleared", () => {
  const f = resetFixture();
  f.reset();

  assert.equal(f.state.filteredRecords.length, 0);
  assert.equal(f.state.recordByRowIndex.size, 0);
  assert.equal(f.state.markers.size, 0);
  assert.equal(f.state.invalidCoordinateRows.length, 0);
  assert.equal(f.state.yearExtent, null);
});

test("AUD-007: all dataset-specific map layers are cleared", () => {
  const f = resetFixture();
  f.reset();

  for (const expected of [
    "cluster:clear",
    "plain:clear",
    "drawn:clear",
    "heat:0",
    "heat:remove",
    "popup:close"
  ]) {
    assert.ok(f.calls.includes(expected), expected);
  }
});

test("AUD-007: pending rendering timers are cancelled", () => {
  const f = resetFixture();
  f.reset();

  assert.deepEqual(f.cancelledTimers, [101, 102]);
  assert.equal(f.ctx.filterRenderTimer, null);
  assert.equal(f.ctx.viewportRenderTimer, null);
});

test("AUD-007: summary and performance counters reset", () => {
  const f = resetFixture();
  f.reset();

  for (const id of [
    "nRows", "nMappable", "nVisible", "nSelected"
  ]) {
    assert.equal(f.$(id).textContent, "0");
  }

  for (const id of [
    "selectionNote", "validationNote", "performanceReadout"
  ]) {
    assert.equal(f.$(id).textContent, "");
  }

  assert.equal(f.ctx.lastFilterMs, 0);
  assert.equal(f.ctx.lastEvaluatedCount, 0);
  assert.equal(f.ctx.lastMatchedCount, 0);
});

test("AUD-007: visualization and filter controls reset", () => {
  const f = resetFixture();
  f.reset();

  assert.equal(f.$("clusterToggle").checked, true);
  assert.equal(f.$("heatToggle").checked, false);
  assert.equal(f.$("includeUnknownYear").checked, true);

  assert.equal(f.$("coreFilters").innerHTML, "");
  assert.equal(f.$("traitFilters").innerHTML, "");

  assert.equal(
    f.$("colorBy").innerHTML,
    '<option value="">None</option>'
  );

  assert.equal(
    f.$("sizeBy").innerHTML,
    '<option value="">None</option>'
  );

  assert.ok(f.calls.includes("yearFilterBlock:hidden"));
});

test("AUD-007: repeated resets remain safe", () => {
  const f = resetFixture();

  assert.doesNotThrow(() => {
    f.reset();
    f.reset();
    f.reset();
  });

  assert.equal(f.state.rows.length, 0);
  assert.equal(f.state.selected.size, 0);
  assert.equal(f.state.recordByRowIndex.size, 0);
});

// ---------------------------------------------------------------------------
// AUD-008: Pending filter and export synchronization
// ---------------------------------------------------------------------------

function synchronizationFixture() {
  const state = {
    records: [
      { rowIndex: 0, lat: 39.1, lon: -96.5 },
      { rowIndex: 1, lat: 39.2, lon: -96.6 },
      { rowIndex: 2, lat: 39.3, lon: -96.7 }
    ],
    visible: new Set([0, 1, 2]),
    selected: new Set([0, 1])
  };

  const timers = new Map();
  const exports = [];
  const alerts = [];
  const zooms = [];

  let nextTimer = 0;
  let renderCount = 0;
  let nextVisible = [1, 2];

  const ctx = vm.createContext({
    state,
    filterRenderTimer: null,

    setTimeout: (callback, delay) => {
      const id = ++nextTimer;
      timers.set(id, { callback, delay });
      return id;
    },

    clearTimeout: id => timers.delete(id),

    render: () => {
      renderCount++;
      state.visible = new Set(nextVisible);
    },

    exportRows: (rows, suffix) => {
      exports.push({
        format: "csv",
        rows: Array.from(rows),
        suffix
      });
    },

    geoJSONDownload: (rows, suffix) => {
      exports.push({
        format: "geojson",
        rows: Array.from(rows),
        suffix
      });
    },

    alert: message => alerts.push(message),

    map: {
      fitBounds: bounds => zooms.push(bounds)
    },

    L: {
      latLngBounds: points => ({
        pad: () => points
      })
    }
  });

  vm.runInContext(
    extract("scheduleFilterRender", "scheduleViewportRender") +
    extract("getActiveSelection", "updateSelectionCount") +
    extract("zoomToFiltered", "renderMapOnly") +
    extract("downloadFilteredGeoJSON", "beginExploration"),
    ctx
  );

  return {
    state,
    ctx,
    timers,
    exports,
    alerts,
    zooms,

    renderCount: () => renderCount,

    setNextVisible: rows => {
      nextVisible = rows;
    },

    schedule: () => ctx.scheduleFilterRender(),

    flush: () => ctx.flushPendingFilterRender(),

    runTimers: () => {
      for (const [id, timer] of [...timers]) {
        timers.delete(id);
        timer.callback();
      }
    }
  };
}

test("AUD-008: filtering remains debounced", () => {
  const f = synchronizationFixture();

  f.schedule();

  assert.equal(f.renderCount(), 0);
  assert.equal(f.timers.size, 1);
  assert.equal([...f.timers.values()][0].delay, 220);
});

test("AUD-008: repeated filter changes replace pending timer", () => {
  const f = synchronizationFixture();

  f.schedule();
  f.schedule();
  f.schedule();

  assert.equal(f.timers.size, 1);
  assert.equal(f.renderCount(), 0);

  f.runTimers();

  assert.equal(f.renderCount(), 1);
  assert.equal(f.ctx.filterRenderTimer, null);
});

test("AUD-008: pending filters can be flushed immediately", () => {
  const f = synchronizationFixture();

  f.schedule();
  f.flush();

  assert.equal(f.renderCount(), 1);
  assert.equal(f.timers.size, 0);
  assert.equal(f.ctx.filterRenderTimer, null);

  assert.deepEqual(
    Array.from(f.state.visible),
    [1, 2]
  );
});

test("AUD-008: flushing settled filters does not render again", () => {
  const f = synchronizationFixture();

  f.flush();

  assert.equal(f.renderCount(), 0);
});

test("AUD-008: filtered CSV uses latest filters", () => {
  const f = synchronizationFixture();

  f.schedule();
  f.ctx.downloadFiltered();

  assert.equal(f.exports.length, 1);
  assert.equal(f.exports[0].format, "csv");
  assert.deepEqual(f.exports[0].rows, [1, 2]);
  assert.equal(f.timers.size, 0);
});

test("AUD-008: filtered GeoJSON uses latest filters", () => {
  const f = synchronizationFixture();

  f.schedule();
  f.ctx.downloadFilteredGeoJSON();

  assert.equal(f.exports.length, 1);
  assert.equal(f.exports[0].format, "geojson");
  assert.deepEqual(f.exports[0].rows, [1, 2]);
});

test("AUD-008: selected CSV uses latest active selection", () => {
  const f = synchronizationFixture();

  f.schedule();
  f.ctx.downloadSelected();

  assert.equal(f.exports.length, 1);
  assert.equal(f.exports[0].format, "csv");
  assert.deepEqual(f.exports[0].rows, [1]);

  assert.deepEqual(
    Array.from(f.state.selected),
    [0, 1]
  );
});

test("AUD-008: selected GeoJSON uses latest active selection", () => {
  const f = synchronizationFixture();

  f.schedule();
  f.ctx.downloadSelectedGeoJSON();

  assert.equal(f.exports.length, 1);
  assert.equal(f.exports[0].format, "geojson");
  assert.deepEqual(f.exports[0].rows, [1]);
});

test("AUD-008: newly excluded selections cannot be exported", () => {
  const f = synchronizationFixture();

  f.setNextVisible([2]);
  f.schedule();

  f.ctx.downloadSelected();
  f.ctx.downloadSelectedGeoJSON();

  assert.equal(f.exports.length, 0);
  assert.equal(f.alerts.length, 2);

  assert.ok(
    f.alerts.every(message =>
      message.includes("No selected records match")
    )
  );
});

test("AUD-008: zoom uses latest filtered coordinates", () => {
  const f = synchronizationFixture();

  f.schedule();
  f.ctx.zoomToFiltered();

  assert.equal(f.zooms.length, 1);

  assert.deepEqual(
    JSON.parse(JSON.stringify(f.zooms[0])),
    [
      [39.2, -96.6],
      [39.3, -96.7]
    ]
  );
});

test("AUD-008: immediate export prevents redundant timer render", () => {
  const f = synchronizationFixture();

  f.schedule();
  f.ctx.downloadFiltered();
  f.runTimers();

  assert.equal(f.renderCount(), 1);
});

test("AUD-008: repeated exports do not recalculate settled filters", () => {
  const f = synchronizationFixture();

  f.schedule();

  f.ctx.downloadFiltered();
  f.ctx.downloadFilteredGeoJSON();
  f.ctx.downloadSelected();
  f.ctx.downloadSelectedGeoJSON();

  assert.equal(f.renderCount(), 1);
  assert.equal(f.exports.length, 4);
});
