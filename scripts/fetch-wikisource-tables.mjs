// Run from the project root with Node 22+
// node scripts/fetch-wikisource-tables.mjs [directory containing .shiji-13.html … .shiji-22.html]
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

// Reference counts cover each Wikisource subtable, excluding its column headings.
// Review source changes before relaxing these checks. Plaintext extracts omit tables.
const layouts = {
  13: [
    ['五帝至夏', 22, 8],
    ['殷', 29, 1, ['殷王']],
    ['周', 10, 12, ['周', '魯', '齊', '晉', '秦', '楚', '宋', '衛', '陳', '蔡', '曹', '燕']],
  ],
  14: [['十二諸侯', 365, 16]],
  15: [['六國', 270, 9]],
  16: [['秦二世期間', 31, 10], ['滅秦以後', 59, 21]],
  17: [['漢興以來諸侯王', 106, 28]],
  18: [['高祖功臣侯', 143, 9]],
  19: [['孝惠時', 3, 7], ['高后時', 31, 6], ['孝文時', 28, 5], ['孝景時', 31, 5]],
  20: [
    ['太史公本表', 73, 8],
    ...['孝武封國名', '孝昭時', '孝宣時', '孝宣之後'].map((name, i) => [name, [4, 12, 29, 1][i], 2, ['國名', '事跡']]),
  ],
  21: [['建元以來王子侯者', 162, 8]],
  22: [['漢興以來將相名臣', 187, 6]],
};
const notes = {
  13: '殷、周两表原无列名，按世系及首行补标。',
  15: '原表前246年起合并周、秦两栏，前220年起合并全部国别栏，均按秦纪年展示。',
  16: '沿用原表纪年，空白年栏承接上行。月份依原书书写，不能直接当作公历月份。列名后的数字标明同组内的栏序。',
  17: '列名后的数字标明同一封国分栏的顺序。',
  19: '原表孝文时、孝景时分别有28、31行，篇中自计为29、30。这里保留原表次序，未擅改归属。',
  20: '太史公本表之后的四张表原无列名，补标为国名、事迹。',
  22: '原表包含续记，止于公元前20年。前62年条按来源保留“安世卒”所在栏，原网页该行分隔有误，归栏存疑。',
};

async function fetchPage(url) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'VisualShijiApp/0.1 (local educational prototype)' },
      signal: AbortSignal.timeout(30000),
    });
    if (res.ok) return res.text();
    if (res.status !== 429 && res.status < 500) throw new Error(url + ' HTTP ' + res.status);
    await delay(Math.max(attempt * 5000, Number(res.headers.get('retry-after')) * 1000 || 0));
  }
  throw new Error('Unavailable: ' + url);
}

function parseRows(html) {
  // These wikitable fragments have explicit closing tags and no nested tables.
  // Fail closed if a later revision needs a more general HTML parser.
  assert.doesNotMatch(html, /<table\b|rowspan=|<img\b/i);
  const rows = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].map(([, row]) => {
    const cells = [...row.matchAll(/<(th|td)\b([^>]*)>([\s\S]*?)<\/\1>/g)].map(([, tag, attrs, raw]) => {
      const text = raw.replace(/<sup\b[^>]*class="reference"[^>]*>[\s\S]*?<\/sup>/g, '')
        .replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').trim();
      assert.doesNotMatch(text, /[&{}\uFFFD\uE000-\uF8FF]/);
      return { tag, text, width: Number(attrs.match(/colspan="(\d+)"/)?.[1] ?? 1) };
    });
    assert.equal(cells.length, row.match(/<t[dh]\b/g)?.length);
    return cells;
  });
  assert.equal(rows.length, html.match(/<tr\b/g)?.length);
  return rows;
}

function extract(body, volume, sectionIndex) {
  const [name, count, width, inferred] = layouts[volume][sectionIndex];
  const rows = parseRows(body);
  // Only the first row is a header. Vol. 17 also marks 206 BCE as <th>.
  const header = inferred ? inferred.map(text => ({ text, width: 1 })) : rows.shift();
  const labels = header.flatMap(cell => Array.from({ length: cell.width }, (_, i) =>
    cell.text.replace(/。$/, '') + (cell.width > 1 ? ' ' + (i + 1) : '')));
  assert.equal(labels.length, width, name);
  assert.equal(rows.length, count, name);
  const firstYear = { 14: 841, 15: 476, 17: 206, 22: 206 }[volume];
  let year;
  return rows.map((cells, index) => {
    if (firstYear) assert.equal(cells[0].text, String(firstYear - index), name);
    if (volume === 16) {
      year = cells[0].text || year;
      assert.match(year, /^20[2-9]$/);
      cells[0].text = year;
    }
    // Two short rows in the source. Their trailing blanks have no reading text.
    if (volume === 13 && sectionIndex === 2 && index === 9 && cells.length === 11) cells.push({ text: '', width: 1 });
    if (volume === 22 && cells[0].text === '62' && cells.length === 5) {
      cells[3].text = cells[3].text.replace(/\s*\|$/, '');
      cells.push({ text: '', width: 1 });
    }
    let column = 0;
    const fields = [];
    for (const cell of cells) {
      let label = labels[column];
      if (column === 0 && (firstYear || volume === 16)) label = '公元前';
      if (cell.width > 1) {
        if (volume === 15 && column === 1 && [2, 8].includes(cell.width)) label = '秦';
        else if (volume === 17 && index === 0) label = label.replace(/ \d+$/, '');
        else throw new Error('Unexpected merged column in ' + name);
      }
      assert.ok(label);
      assert.doesNotMatch(cell.text, /\|/);
      if (cell.text) fields.push([label, cell.text]);
      column += cell.width;
    }
    assert.equal(column, width, name + ' row ' + (index + 1));
    assert.ok(fields.length);
    return { group: name, fields };
  });
}

const books = [];
for (let volume = 13; volume <= 22; volume++) {
  const url = 'https://zh.wikisource.org/wiki/史記/卷0' + volume;
  const html = process.argv[2]
    ? await fs.readFile(path.join(process.argv[2], '.shiji-' + volume + '.html'), 'utf8')
    : await fetchPage(url);
  const revision = html.match(/"wgRevisionId":(\d+)/)?.[1];
  assert.ok(revision && html.includes('卷0' + volume));
  const tables = [...html.matchAll(/<table class="wikitable"[^>]*>([\s\S]*?)<\/table>/g)];
  assert.equal(tables.length, layouts[volume].length);
  const rows = tables.flatMap(([, body], i) => extract(body, volume, i));
  books.push({ volume, sourceUrl: 'https://zh.wikisource.org/w/index.php?oldid=' + revision, note: notes[volume] ?? '', rows });
  console.log(volume, rows.length, 'rows', rows.reduce((n, row) => n + row.fields.length, 0), 'nonempty cells');
}

const target = new URL('../src/data/shiji-tables.json', import.meta.url);
const temporary = new URL(target.href + '.' + process.pid + '.tmp');
try {
  await fs.writeFile(temporary, JSON.stringify(books), { encoding: 'utf8', flag: 'wx', flush: true });
  await fs.rename(temporary, target);
} finally {
  await fs.rm(temporary, { force: true });
}
