
// AUD-011: CSV structural validation and export integrity.
// Requires PapaParse 5.4.1.

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const Papa = require("papaparse");

const html = fs.readFileSync(
  path.join(__dirname, "../index.html"),
  "utf8"
);

function extract(name, next) {
  const start = html.indexOf("function " + name + "(");
  const end = html.indexOf(
    "function " + next + "(",
    start + 1
  );

  assert.ok(start >= 0 && end > start);

  return html.slice(start, end);
}

function fixture() {
  const alerts = [];
  const downloads = [];
  const fileNote = { textContent: "" };

  let resets = 0;
  let mappingBuilds = 0;
  let stage = "upload";

  const state = {
    fileName: "previous.csv",
    headers: ["id"],
    rows: [{ id: "previous" }]
  };

  const ctx = vm.createContext({
    Papa,
    state,
    Blob,
    alert: message => alerts.push(message),
    console: { warn() {} },
    $: () => fileNote,

    resetDataState() {
      resets++;
    },

    buildMappingUI() {
      mappingBuilds++;
    },

    setStage(value) {
      stage = value;
    },

    URL: {
      createObjectURL(blob) {
        downloads.push(blob);
        return "blob:test";
      },
      revokeObjectURL() {}
    },

    document: {
      createElement() {
        return {
          style: {},
          click() {},
          remove() {}
        };
      },
      body: {
        appendChild() {}
      }
    },

    setTimeout() {}
  });

  vm.runInContext(
    extract("parseValidatedCSV", "parseDatasetText") +
    extract("parseDatasetText", "resetDataState") +
    extract("csvDownload", "safeFileStem"),
    ctx
  );

  return {
    ctx,
    state,
    alerts,
    downloads,
    fileNote,
    resets: () => resets,
    mappingBuilds: () => mappingBuilds,
    stage: () => stage
  };
}

function parse(text) {
  const f = fixture();

  return JSON.parse(
    JSON.stringify(f.ctx.parseValidatedCSV(text))
  );
}

function reject(text, expected) {
  const result = parse(text);

  assert.equal(result.ok, false);

  assert.ok(
    result.errors.some(error =>
      error.includes(expected)
    ),
    JSON.stringify(result.errors)
  );
}

// Valid data preservation

test("AUD-011: valid CSV accepted", () => {
  const result = parse(
    "id,latitude,longitude\n001,39.1,-96.5"
  );

  assert.equal(result.ok, true);
  assert.equal(result.rows.length, 1);
  assert.equal(result.rows[0].id, "001");
});

test("AUD-011: empty field values preserved", () => {
  const result = parse("id,mass\n001,\n002,25");

  assert.equal(result.ok, true);
  assert.equal(result.rows[0].mass, "");
  assert.equal(result.rows[1].mass, "25");
});

test("AUD-011: quoted commas preserved", () => {
  const result = parse(
    'id,remarks\n001,"Adult, male"'
  );

  assert.equal(result.ok, true);
  assert.equal(result.rows[0].remarks, "Adult, male");
});

test("AUD-011: escaped quotation marks preserved", () => {
  const result = parse(
    'id,remarks\n001,"Recorded as ""adult"""'
  );

  assert.equal(result.ok, true);
  assert.equal(
    result.rows[0].remarks,
    'Recorded as "adult"'
  );
});

test("AUD-011: multiline quoted fields preserved", () => {
  const result = parse(
    'id,remarks\n001,"First line\nSecond line"'
  );

  assert.equal(result.ok, true);
  assert.equal(
    result.rows[0].remarks,
    "First line\nSecond line"
  );
});

test("AUD-011: Unicode values preserved", () => {
  const result = parse(
    "id,locality\n001,Café"
  );

  assert.equal(result.ok, true);
  assert.equal(result.rows[0].locality, "Café");
});

test("AUD-011: UTF-8 byte order mark handled", () => {
  const result = parse(
    "\uFEFFid,mass\r\n001,25\r\n"
  );

  assert.equal(result.ok, true);
  assert.deepEqual(result.headers, ["id", "mass"]);
  assert.equal(result.rows[0].id, "001");
});

test("AUD-011: empty lines ignored", () => {
  const result = parse(
    "id,mass\n\n001,25\n\n002,30\n"
  );

  assert.equal(result.ok, true);
  assert.equal(result.rows.length, 2);
});

test("AUD-011: fully empty delimited record retained", () => {
  const result = parse("id,mass\n,\n001,25");

  assert.equal(result.ok, true);
  assert.equal(result.rows.length, 2);
  assert.deepEqual(
    result.rows[0],
    { id: "", mass: "" }
  );
});

// Invalid CSV rejection

test("AUD-011: duplicate headers rejected", () => {
  reject(
    "id,mass,mass\n001,25,30",
    "Duplicate column header"
  );
});

test("AUD-011: normalized duplicate headers rejected", () => {
  reject(
    "id,mass, mass\n001,25,30",
    "Duplicate column header"
  );
});

test("AUD-011: blank header rejected", () => {
  reject(
    "id,,mass\n001,value,25",
    "blank header"
  );
});

test("AUD-011: extra fields rejected", () => {
  reject(
    "id,mass\n001,25,unexpected",
    "expected 2 fields but found 3"
  );
});

test("AUD-011: missing fields rejected", () => {
  reject(
    "id,mass\n001",
    "expected 2 fields but found 1"
  );
});

test("AUD-011: unclosed quotation rejected", () => {
  const result = parse(
    'id,remarks\n001,"Unclosed quotation'
  );

  assert.equal(result.ok, false);
  assert.ok(result.errors.length > 0);
});

test("AUD-011: empty file rejected", () => {
  reject("", "empty");
});

test("AUD-011: header-only file rejected", () => {
  reject(
    "id,mass",
    "at least one data record"
  );
});

// Application state protection

test("AUD-011: rejected import preserves previous dataset", () => {
  const f = fixture();

  f.ctx.parseDatasetText(
    "id,mass\n001,25,unexpected",
    "invalid.csv"
  );

  assert.equal(f.resets(), 0);
  assert.equal(f.mappingBuilds(), 0);
  assert.equal(f.state.fileName, "previous.csv");
  assert.equal(f.state.rows[0].id, "previous");
  assert.equal(f.alerts.length, 1);
});

test("AUD-011: valid import initializes dataset", () => {
  const f = fixture();

  f.ctx.parseDatasetText(
    "id,mass\n001,25",
    "valid.csv"
  );

  assert.equal(f.resets(), 1);
  assert.equal(f.mappingBuilds(), 1);
  assert.equal(f.state.fileName, "valid.csv");
  assert.equal(f.state.rows[0].id, "001");
  assert.equal(f.stage(), "mapping");
  assert.equal(f.alerts.length, 0);
});

// Export integrity

test("AUD-011: CSV export preserves source column order", async () => {
  const f = fixture();

  f.state.headers = ["id", "10", "2", "mass"];

  const rows = [{
    id: "001",
    "10": "A",
    "2": "B",
    mass: "25"
  }];

  f.ctx.csvDownload(rows, "test.csv");

  assert.equal(f.downloads.length, 1);

  const csv = await f.downloads[0].text();

  const exported = Papa.parse(csv, {
    header: false,
    skipEmptyLines: true
  });

  assert.deepEqual(
    exported.data[0],
    ["id", "10", "2", "mass"]
  );

  assert.deepEqual(
    exported.data[1],
    ["001", "A", "B", "25"]
  );
});

test("AUD-011: CSV round trip preserves parsed values", async () => {
  const f = fixture();

  const original =
    'id,mass,remarks\n' +
    '000123,,"Adult, male"\n' +
    '000124,25,"Recorded as ""adult"""\n' +
    '000125,30,"First line\nSecond line"';

  const imported = f.ctx.parseValidatedCSV(original);

  assert.equal(imported.ok, true);

  f.state.headers = imported.headers;

  f.ctx.csvDownload(imported.rows, "roundtrip.csv");

  const exported = await f.downloads[0].text();

  const reimported =
    f.ctx.parseValidatedCSV(exported);

  assert.equal(reimported.ok, true);

  assert.deepEqual(
    JSON.parse(JSON.stringify(reimported)),
    JSON.parse(JSON.stringify(imported))
  );
});

// Full inline JavaScript syntax validation

test("Application inline JavaScript has valid syntax", () => {
  const scripts = [
    ...html.matchAll(
      /<script\b[^>]*>([\s\S]*?)<\/script>/gi
    )
  ];

  const inlineScripts = scripts
    .map(match => match[1])
    .filter(source => source.trim());

  assert.ok(inlineScripts.length > 0);

  for (const source of inlineScripts) {
    assert.doesNotThrow(
      () => new vm.Script(source)
    );
  }
});
