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
const { tableExamples } = require('../src/data/tableExamples.ts');
const { UNITS } = require('../src/data/units.ts');
const { topicStudies } = require('../src/data/topics/studies.ts');
const { topicTerms } = require('../src/data/topics/terms.ts');
const { republicSnapshots } = require('../src/data/republicSnapshots.ts');
const { lateQingSnapshots } = require('../src/data/lateQingSnapshots.ts');
const { empireSnapshots } = require('../src/data/empireSnapshots.ts');
const { songSnapshots } = require('../src/data/songSnapshots.ts');
const { lateTangSnapshots } = require('../src/data/suitang/lateSnapshots.ts');
const { warTangSnapshots } = require('../src/data/suitang/warSnapshots.ts');
const { midTangSnapshots } = require('../src/data/suitang/midSnapshots.ts');
const { earlyTangSnapshots } = require('../src/data/suitang/earlySnapshots.ts');
const { terms: tangTerms } = require('../src/data/suitang/terms.ts');
const { storyLinks: tangStoryLinks } = require('../src/data/suitang/links.ts');
const { springSnapshots } = require('../src/data/spring/snapshots.ts');
const { chuSnapshots } = require('../src/data/chuSnapshots.ts');
const { statesSnapshots, hanSnapshots } = require('../src/data/ancientSnapshots.ts');
const { divisionSnapshots } = require('../src/data/divisionSnapshots.ts');
const { topicFrames, topicCoordinates } = require('../src/data/topics/atlas.ts');
const { topicVisuals } = require('../src/data/topics/visuals.ts');
const { topicCourts } = require('../src/data/topics/courts.ts');
const { mapLabels } = require('../src/data/suitang/mapLabels.ts');
const { HISTORY_SOURCES } = require('../src/data/history.ts');
const { eventArticles } = require('../src/data/eventArticles.ts');
const { eventContracts, validateEventContract } = require('../src/data/eventContract.ts');
const { auditedArticleCitations } = require('../src/data/articleCitations.ts');
const { directRelations, auditedPersonRelationRows } = require('../src/data/personRelations.ts');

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
  CREATE TABLE event_metadata(event_id TEXT PRIMARY KEY REFERENCES events, date_label TEXT NOT NULL, precision TEXT NOT NULL, confidence TEXT NOT NULL, start_year INTEGER, end_year INTEGER, sort_key REAL NOT NULL, primary_period_id TEXT NOT NULL, granularity TEXT NOT NULL CHECK(granularity IN ('major','event','reading','overview')), section_refs_json TEXT NOT NULL, source_refs_json TEXT NOT NULL, CHECK((start_year IS NULL)=(end_year IS NULL)), CHECK(start_year<=end_year));
  CREATE TABLE event_periods(event_id TEXT REFERENCES event_metadata, period_id TEXT, PRIMARY KEY(event_id,period_id)) WITHOUT ROWID;
  CREATE TABLE event_topic_stages(event_id TEXT REFERENCES event_metadata, topic_id TEXT, stage_index INTEGER, stage_title TEXT NOT NULL, PRIMARY KEY(event_id,topic_id,stage_index)) WITHOUT ROWID;
  CREATE TABLE event_evidence(event_id TEXT REFERENCES events, source_url TEXT, evidence_json TEXT NOT NULL, PRIMARY KEY(event_id,source_url)) WITHOUT ROWID;
  CREATE TABLE person_relation_evidence(person_a TEXT REFERENCES people, person_b TEXT REFERENCES people, forward_label TEXT NOT NULL, reverse_label TEXT NOT NULL, evidence_json TEXT NOT NULL, PRIMARY KEY(person_a,person_b), CHECK(person_a<person_b)) WITHOUT ROWID;
  CREATE TABLE event_studies(event_id TEXT PRIMARY KEY REFERENCES events, turning_point TEXT, long_term_impact TEXT, reading_question TEXT, answer_heading TEXT);
  CREATE TABLE event_articles(event_id TEXT PRIMARY KEY REFERENCES events, overview TEXT NOT NULL, sections_json TEXT NOT NULL, chronology_json TEXT NOT NULL, next_json TEXT NOT NULL, sources_json TEXT NOT NULL, outline_only INTEGER NOT NULL CHECK(outline_only IN (0,1)), timeline_note TEXT);
  CREATE TABLE event_milestones(event_id TEXT REFERENCES event_articles, seq INTEGER, target_event TEXT REFERENCES events, target_person TEXT REFERENCES people, PRIMARY KEY(event_id,seq), CHECK((target_event IS NULL) <> (target_person IS NULL))) WITHOUT ROWID;
  CREATE TABLE topic_guides(topic_id TEXT PRIMARY KEY, title TEXT NOT NULL, content_json TEXT NOT NULL);
  CREATE TABLE map_annotations(plate_id TEXT PRIMARY KEY, labels_json TEXT NOT NULL);
  CREATE TABLE history_sources(id TEXT PRIMARY KEY, title TEXT, publisher TEXT, url TEXT, note TEXT);
  CREATE TABLE person_sources(person_id TEXT REFERENCES people, source_id TEXT REFERENCES history_sources, PRIMARY KEY(person_id,source_id)) WITHOUT ROWID;
  CREATE TABLE event_sources(event_id TEXT REFERENCES events, source_id TEXT REFERENCES history_sources, PRIMARY KEY(event_id,source_id)) WITHOUT ROWID;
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
  CREATE TABLE table_examples(volume INTEGER PRIMARY KEY, seq INTEGER NOT NULL, heading TEXT NOT NULL, explanation TEXT NOT NULL, FOREIGN KEY(volume,seq) REFERENCES table_rows);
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
  for (const row of eventContracts) {
    assert.deepEqual(validateEventContract(row), [], 'Invalid event metadata: '+row.id);
    insert('event_metadata',row.id,row.time.dateLabel,row.time.precision,row.time.confidence,row.time.range?.[0],row.time.range?.[1],row.time.sortKey,row.primaryPeriodId,row.level,JSON.stringify(row.sectionRefs),JSON.stringify(row.sourceRefs));
    for(const period of row.periodIds) insert('event_periods',row.id,period);
    for(const stage of row.topicStages) insert('event_topic_stages',row.id,stage.topicId,stage.stageIndex,stage.stageTitle);
  }
  for (const event of EVENTS) for(const row of auditedArticleCitations(event))
    insert('event_evidence',event.id,row.url,JSON.stringify({...row.evidence,...(row.auditClaims.length?{auditClaims:row.auditClaims}:{}),...(row.citationAudit?{auditAssessment:row.citationAudit}:{})}));
  const relationRows=new Map();
  for(const [a,b] of directRelations){
    const [first,second]=['person-'+a,'person-'+b].sort();
    for(const person of [first,second]) if(!relationRows.has(person))
      relationRows.set(person,new Map(auditedPersonRelationRows(person).map(row=>[row.id,row])));
    const forward=relationRows.get(first).get(second),reverse=relationRows.get(second).get(first);
    assert.ok(forward&&reverse,'Missing reciprocal relation '+first+'/'+second);
    insert('person_relation_evidence',first,second,forward.label,reverse.label,JSON.stringify([forward.evidence,reverse.evidence].map(e=>({...e,...(forward.audit?{audit:forward.audit}:{})}))));
  }
  for (const [slug, study] of Object.entries(topicStudies))
    insert('event_studies', 'event-' + slug, study.turn, study.impact, study.question, study.focus);
  for (const [slug, article] of Object.entries(eventArticles)) {
    const id = 'event-' + slug;
    assert.equal(all.get(id)?.type, 'event', 'Invalid article event ' + id);
    assert.ok(article.overview && article.sections.length >= 3 && article.chronology.length >= 3 && article.sources.length);
    for (const [, target] of article.next) assert.equal(all.get(target)?.type, 'event', 'Invalid next event ' + target);
    insert('event_articles', id, article.overview, JSON.stringify(article.sections), JSON.stringify(article.chronology), JSON.stringify(article.next), JSON.stringify(article.sources), article.outlineOnly ? 1 : 0, article.timelineNote);
    for (const [label, target] of Object.entries(article.milestones ?? {})) {
      const index = article.chronology.findIndex(([date]) => date === label);
      assert.ok(index >= 0, 'Missing chronology label ' + label);
      const person = all.get(target)?.type === 'person';
      insert('event_milestones', id, index + 1, person ? null : target, person ? target : null);
    }
  }
  const tangUnit = UNITS.find(unit => unit.id === 'tang');
  insert('topic_guides', tangUnit.id, tangUnit.title, JSON.stringify({
    unit: tangUnit, snapshots: [...earlyTangSnapshots, ...midTangSnapshots, ...warTangSnapshots, ...lateTangSnapshots], frames: topicFrames.tang,
    coordinates: topicCoordinates.tang, terms: tangTerms, storyLinks: tangStoryLinks,
  }));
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
        ...(unit.id === 'spring' ? { snapshots: springSnapshots } : unit.id === 'chu' ? { snapshots: chuSnapshots } : unit.id === 'states' ? { snapshots: statesSnapshots } : unit.id === 'han' ? { snapshots: hanSnapshots } : unit.id === 'division' ? { snapshots: divisionSnapshots } : unit.id === 'song' ? { snapshots: songSnapshots } : unit.id === 'empire' ? { snapshots: empireSnapshots } : unit.id === 'qing' ? { snapshots: lateQingSnapshots } : unit.id === 'modern' ? { snapshots: republicSnapshots } : {}),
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
  for (const p of PEOPLE)
    for (const source of p.sourceIds ?? []) insert('person_sources', p.id, source);
  for (const e of EVENTS)
    for (const source of e.sourceIds ?? []) insert('event_sources', e.id, source);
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
    const example = tableExamples[volume];
    assert.ok(example && rows[example.row], 'Missing example row in volume ' + volume);
    for (const id of example.itemIds) assert.ok(all.get(id)?.chapterIds.includes(CHAPTERS[volume - 1].id), id);
    insert('table_examples', volume, example.row + 1, example.heading, example.explanation);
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
