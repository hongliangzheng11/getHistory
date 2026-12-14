// OpenCC 1.1.9 TSCharacters.txt (Apache 2.0, see OpenCC-LICENSE.txt).
// Use each character's first reading for lookup only. Keep the source text intact.
import characters from './ts-characters.json';
const lookup: Record<string, string> = {
  ...characters,
  爲: '为',
  衞: '卫',
  羣: '群',
  說: '说',
  於: '于',
  敎: '教',
  彊: '强',
  髙: '高',
  旣: '既',
  卽: '即',
  眞: '真',
  兪: '俞',
  竝: '并',
  甞: '尝',
  産: '产',
};
const ignore = /[\s，。？、：；！“”《》「」『』·‘’（）【】,.?!:;'"]/;

function fold(ch: string) {
  return ignore.test(ch) ? '' : (lookup[ch] ?? ch.toLowerCase());
}

export function normalizeSearch(value: string) {
  let out = '';
  for (const ch of value) out += fold(ch);
  return out;
}

// Hit ranges refer to UTF-16 offsets in the original (including punctuation).
export function matchRange(text: string, query: string) {
  const key = normalizeSearch(query);
  if (!key) return undefined;
  const offsets: number[] = [];
  let folded = '',
    pos = 0;
  for (const ch of text) {
    const value = fold(ch);
    for (let i = 0; i < value.length; i++) offsets.push(pos);
    folded += value;
    pos += ch.length;
  }
  const start = folded.indexOf(key);
  if (start < 0) return undefined;
  const last = offsets[start + key.length - 1];
  return [offsets[start], last + (text.codePointAt(last)! > 65535 ? 2 : 1)] as const;
}
