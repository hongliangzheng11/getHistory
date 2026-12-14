import fs from 'node:fs/promises';
import path from 'node:path';
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const root = process.cwd();
const chapters = [];
const outputPath = path.join(root, 'src', 'data', 'classical-shiji.json');
const fetchVolume = async (volume) => {
  const title = `史記 (維基文庫點校本)/卷${String(volume).padStart(3, '0')}`;
  const query = new URLSearchParams({ action: 'query', titles: title, prop: 'extracts', explaintext: '1', format: 'json', redirects: '1' });
  query.set('explaintext', '1');
  for (let attempt = 0; attempt < 6; attempt++) {
    const response = await fetch(`https://zh.wikisource.org/w/api.php?${query}`, { headers: { 'User-Agent': 'VisualShijiApp/0.1 (local educational prototype)' } });
    if (response.status === 429 || response.status >= 500) {
      const retryAfter = Number(response.headers.get('retry-after'));
      await delay(Math.max(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 5000, (attempt + 1) * 5000));
      continue;
    }
    if (!response.ok) throw new Error(`MediaWiki API ${response.status} for volume ${volume}`);
    const payload = await response.json();
    const page = Object.values(payload.query.pages).find((candidate) => candidate.title === title);
    if (!page?.extract) throw new Error(`Missing extract for volume ${volume}`);
    let text = page.extract.replace(/^\s+|\s+$/g, '');
    if (volume === 27) text = text.replace('}}客星出天廷', '客星出天廷');
    return {
      volume, title: page.title,
      sourceUrl: `https://zh.wikisource.org/zh-hans/史记/卷${String(volume).padStart(3, '0')}`,
      text,
      paragraphCount: text.split(/\n\s*\n/).filter(Boolean).length,
      privateUseGlyphCount: (text.match(/[\uE000-\uF8FF]/g) || []).length,
      replacementCharacterCount: (text.match(/\uFFFD/g) || []).length,
      braceMarkerCount: (text.match(/[{}]/g) || []).length,
    };
  }
  throw new Error(`Repeated throttling for volume ${volume}`);
};
for (let volume = 1; volume <= 130; volume++) {
  chapters.push(await fetchVolume(volume));
  if (volume % 10 === 0) console.log('Fetched', volume, '/ 130 chapters');
  if (volume < 130) await delay(1000);
}
// Never replace a complete corpus with a checkpoint or a truncated write.
if (chapters.length !== 130 || chapters.some((c, i) => c.volume !== i + 1 || !c.text.trim() || c.replacementCharacterCount)) {
  throw new Error('Incomplete or malformed chapter download. Original corpus unchanged.');
}
const temporary = outputPath + '.' + process.pid + '.tmp';
try {
  await fs.writeFile(temporary, JSON.stringify(chapters), { encoding: 'utf8', flag: 'wx', flush: true });
  await fs.rename(temporary, outputPath);
} finally {
  await fs.rm(temporary, { force: true });
}
const summary = {
  chapterCount: chapters.length,
  totalCharacters: chapters.reduce((sum, item) => sum + item.text.length, 0),
  privateUseGlyphCount: chapters.reduce((sum, item) => sum + item.privateUseGlyphCount, 0),
  replacementCharacterCount: chapters.reduce((sum, item) => sum + item.replacementCharacterCount, 0),
  braceMarkerCount: chapters.reduce((sum, item) => sum + item.braceMarkerCount, 0),
  missingVolumes: Array.from({ length: 130 }, (_, i) => i + 1).filter((volume) => !chapters.some((item) => item.volume === volume)),
  volumesWithPrivateUseGlyphs: chapters.filter((item) => item.privateUseGlyphCount > 0).map(({ volume, privateUseGlyphCount }) => ({ volume, privateUseGlyphCount })),
  outputPath, outputBytes: (await fs.stat(outputPath)).size,
};
console.log(JSON.stringify(summary, null, 2));
