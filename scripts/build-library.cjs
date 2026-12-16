/* global __dirname */
// Node 24: node scripts/build-library.cjs
// Build from the exact TypeScript exports the app consumes. No generated JS files.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => {
  const compiled = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  module._compile(compiled.outputText, filename);
};
const { CHAPTERS, PEOPLE, EVENTS, LIBRARY, TIMELINE_IDS } = require('../src/data/shiji.ts');
const { normalizeSearch } = require('../src/data/normalize.ts');
const { chapterSignature, chapterLookup } = require('../src/data/searchIndex.ts');
const tables = require('../src/data/shiji-tables.json');
const { UNITS } = require('../src/data/units.ts');
const { topicStudies } = require('../src/data/topics/studies.ts');
const { topicTerms } = require('../src/data/topics/terms.ts');
const { topicFrames, topicCoordinates } = require('../src/data/topics/atlas.ts');
const { topicVisuals } = require('../src/data/topics/visuals.ts');
const { topicCourts } = require('../src/data/topics/courts.ts');
const { mapLabels } = require('../src/data/suitang/mapLabels.ts');
const { HISTORY_SOURCES } = require('../src/data/history.ts');

const all = new Map(LIBRARY.map((item) => [item.id, item]));
assert.equal(all.size, LIBRARY.length, 'Duplicate library ID');
assert.equal(CHAPTERS.length, 130);
assert.equal(tables.length, 10);
assert.equal(new Set(TIMELINE_IDS).size, TIMELINE_IDS.length, 'Duplicate timeline event ID');
for (const id of TIMELINE_IDS) assert.equal(all.get(id)?.type, 'event', 'Invalid timeline event ' + id);
for (const item of LIBRARY) {
  assert.ok(item.id && item.id.trim() === item.id);
  const back = item.type === 'chapter' ? 'chapterIds' : item.type === 'event' ? 'eventIds' : 'peopleIds';
  for (const [field, type] of Object.entries({
    personIds: 'person',
    peopleIds: 'person',
    eventIds: 'event',
    chapterIds: 'chapter',
  })) {
    const ids = item[field] ?? [];
    assert.equal(new Set(ids).size, ids.length, 'Repeated link from ' + item.id);
    for (const id of ids) {
      const target = all.get(id);
      const reverse = back === 'peopleIds' && target?.type === 'event' ? 'personIds' : back;
      assert.equal(target?.type, type, item.id + ' references invalid ID ' + id);
      assert.ok(target[reverse]?.includes(item.id), 'Missing reverse edge ' + id + ' -> ' + item.id);
    }
  }
}

const schema = `
  PRAGMA foreign_keys = ON;
  PRAGMA user_version = 1;
  PRAGMA temp_store = MEMORY;
  BEGIN;
  CREATE TABLE chapters(volume INTEGER PRIMARY KEY CHECK(volume BETWEEN 1 AND 130), id TEXT NOT NULL UNIQUE, title TEXT, category TEXT, summary TEXT, url TEXT, signature TEXT NOT NULL);
  CREATE TABLE people(id TEXT PRIMARY KEY, name TEXT, role TEXT, era TEXT, aliases TEXT, summary TEXT, biography TEXT);
  CREATE TABLE events(id TEXT PRIMARY KEY, title TEXT, era TEXT, date TEXT, summary TEXT, background TEXT, course TEXT, outcome TEXT);
  CREATE TABLE event_studies(event_id TEXT PRIMARY KEY REFERENCES events, turning_point TEXT, long_term_impact TEXT, reading_question TEXT);
  CREATE TABLE topic_guides(topic_id TEXT PRIMARY KEY, title TEXT NOT NULL, content_json TEXT NOT NULL);
  CREATE TABLE map_annotations(plate_id TEXT PRIMARY KEY, labels_json TEXT NOT NULL);
  CREATE TABLE history_sources(id TEXT PRIMARY KEY, title TEXT, publisher TEXT, url TEXT, note TEXT);
  CREATE TABLE chapter_people(volume INTEGER REFERENCES chapters, person_id TEXT REFERENCES people, PRIMARY KEY(volume, person_id)) WITHOUT ROWID;
  CREATE TABLE chapter_events(volume INTEGER REFERENCES chapters, event_id TEXT REFERENCES events, PRIMARY KEY(volume, event_id)) WITHOUT ROWID;
  CREATE TABLE event_people(event_id TEXT REFERENCES events, person_id TEXT REFERENCES people, PRIMARY KEY(event_id, person_id)) WITHOUT ROWID;
  CREATE TABLE blocks(volume INTEGER REFERENCES chapters, seq INTEGER, kind TEXT, body TEXT NOT NULL, normalized TEXT NOT NULL, PRIMARY KEY(volume,seq)) WITHOUT ROWID;
  CREATE TABLE characters(glyph TEXT, volume INTEGER REFERENCES chapters, PRIMARY KEY(glyph, volume)) WITHOUT ROWID;
  CREATE TABLE passages(volume INTEGER REFERENCES chapters, seq INTEGER, heading TEXT, anchor TEXT, original TEXT, translation TEXT, source TEXT, note TEXT, PRIMARY KEY(volume,seq)) WITHOUT ROWID;
  CREATE TABLE passage_people(volume INTEGER, seq INTEGER, person_id TEXT REFERENCES people, PRIMARY KEY(volume,seq,person_id), FOREIGN KEY(volume,seq) REFERENCES passages) WITHOUT ROWID;
  CREATE TABLE passage_events(volume INTEGER, seq INTEGER, event_id TEXT REFERENCES events, PRIMARY KEY(volume,seq,event_id), FOREIGN KEY(volume,seq) REFERENCES passages) WITHOUT ROWID;
  CREATE TABLE table_sources(volume INTEGER PRIMARY KEY REFERENCES chapters, url TEXT, note TEXT);
  CREATE TABLE table_rows(volume INTEGER REFERENCES table_sources, seq INTEGER, section TEXT, PRIMARY KEY(volume,seq)) WITHOUT ROWID;
  CREATE TABLE table_cells(volume INTEGER, seq INTEGER, col INTEGER, label TEXT, body TEXT, PRIMARY KEY(volume,seq,col), FOREIGN KEY(volume,seq) REFERENCES table_rows) WITHOUT ROWID;
  CREATE INDEX person_chapters ON chapter_people(person_id,volume);
  CREATE INDEX event_chapters ON chapter_events(event_id,volume);
  CREATE INDEX person_events ON event_people(person_id,event_id);
`;
function populate(db) {
  db.exec(schema);
  const statements = new Map();
  const plainText = new Map();
  function insert(name, ...values) {
    if (!statements.has(name)) {
      const sql = 'INSERT INTO ' + name + ' VALUES (' + values.map(() => '?').join(',') + ')';
      statements.set(name, db.prepare(sql));
    }
    statements.get(name).run(...values.map((value) => value ?? null));
  }
  for (const p of PEOPLE)
    insert(
      'people',
      p.id,
      p.name,
      p.role,
      p.era,
      JSON.stringify(p.aliases),
      p.summary,
      JSON.stringify(p.biography),
    );
  for (const e of EVENTS) {
    insert(
      'events',
      e.id,
      e.title,
      e.era,
      e.date,
      e.summary,
      e.background,
      JSON.stringify(e.course),
      e.outcome,
    );
    for (const person of e.personIds) insert('event_people', e.id, person);
  }
  for (const [slug, study] of Object.entries(topicStudies))
    insert('event_studies', 'event-' + slug, study.turn, study.impact, study.question);
  for (const unit of UNITS.filter((u) => u.id !== 'tang'))
    insert(
      'topic_guides',
      unit.id,
      unit.title,
      JSON.stringify({
        unit,
        ...(unit.id === 'spring'
          ? {
              states: require('../src/data/spring/states.json'),
              stories: require('../src/data/spring/stories.json'),
              chronology: require('../src/data/spring/index.ts').springEntries,
            }
          : {}),
        frames: topicFrames[unit.id],
        coordinates: topicCoordinates[unit.id],
        terms: topicTerms[unit.id],
        visual: topicVisuals[unit.id],
        courts: topicCourts[unit.id],
      }),
    );
  for (const [id, labels] of Object.entries(mapLabels)) insert('map_annotations', id, JSON.stringify(labels));
  for (const source of HISTORY_SOURCES)
    insert('history_sources', source.id, source.title, source.publisher, source.url, source.note);
  for (const chapter of CHAPTERS) {
    const volume = Number(chapter.number);
    insert(
      'chapters',
      volume,
      chapter.id,
      chapter.title,
      chapter.category,
      chapter.summary,
      chapter.classicalSourceUrl,
      chapterSignature(chapter),
    );
    for (const id of chapter.peopleIds) insert('chapter_people', volume, id);
    for (const id of chapter.eventIds) insert('chapter_events', volume, id);
    const chars = new Set();
    const paragraphs = [];
    chapter.classicalBlocks.forEach((block, i) => {
      const normalized = normalizeSearch(block.text);
      insert('blocks', volume, i + 1, block.type, block.text, normalized);
      if (block.type === 'paragraph') {
        paragraphs.push(normalized);
        for (const ch of normalized) chars.add(ch);
      }
    });
    plainText.set(chapter.id, paragraphs);
    for (const ch of chars) insert('characters', ch, volume);
    chapter.passages.forEach((p, i) => {
      const anchor = normalizeSearch(p.anchor);
      assert.ok(
        anchor && paragraphs.some((text) => text.includes(anchor)),
        'Missing passage anchor ' + p.anchor,
      );
      insert(
        'passages',
        volume,
        i + 1,
        p.heading,
        p.anchor,
        p.original,
        p.translation?.join('\n'),
        p.source,
        p.note,
      );
      for (const id of p.itemIds) {
        const person = all.get(id)?.type === 'person';
        assert.ok((person ? chapter.peopleIds : chapter.eventIds).includes(id), 'Invalid passage link ' + id);
        insert(person ? 'passage_people' : 'passage_events', volume, i + 1, id);
      }
    });
  }
  for (const { volume, sourceUrl, note, rows } of tables) {
    assert.ok(volume >= 13 && volume <= 22 && rows.length > 0);
    insert('table_sources', volume, sourceUrl, note);
    rows.forEach((row, i) => {
      insert('table_rows', volume, i + 1, row.group);
      row.fields.forEach(([label, text], j) => insert('table_cells', volume, i + 1, j + 1, label, text));
    });
  }
  assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
  assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check, 'ok');
  const samples = [
    '秦',
    '黄帝者',
    '項籍者',
    '项籍者',
    '蕭何',
    '项羽',
    '刘邦',
    '沛公，旦日',
    '先破秦入咸陽者王之',
    '不存在的检索内容',
  ];
  for (const sample of samples) {
    const term = normalizeSearch(sample);
    const { sql, params } = chapterLookup(term);
    const expected = CHAPTERS.filter((c) => plainText.get(c.id).some((text) => text.includes(term))).map(
      (c) => c.id,
    );
    assert.deepEqual(
      db
        .prepare(sql)
        .all(...params)
        .map((row) => row.id),
      expected,
      'SQL and JS differ for: ' + sample,
    );
  }
  db.exec('COMMIT;');
  for (const name of statements.keys())
    console.log(name, db.prepare('SELECT count(*) AS n FROM ' + name).get().n);
}

const target = path.join(__dirname, '../assets/library.db');
const temp = target + '.' + process.pid + '.tmp';
try {
  const db = new DatabaseSync(temp);
  try {
    populate(db);
  } finally {
    db.close();
  }
  fs.renameSync(temp, target);
  console.log('Verified', target, fs.statSync(target).size, 'bytes');
} finally {
  fs.rmSync(temp, { force: true });
}
