const assert = require('node:assert/strict');
const fs = require('node:fs'), ts = require('typescript');
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), {
  compilerOptions: { module: 1, target: 9 }
}).outputText, f);
const { appStack, planNavigation, resolveDestination } = require('../src/navigationPolicy.ts');
const route = (name, params = {}) => ({ name, params, key: JSON.stringify([name, params]) });
const tabs = route('(tabs)'), search = route('search');
const shun = route('detail/[id]', { id: 'person-shun' });
const yao = route('detail/[id]', { id: 'person-yao' });
const event = route('detail/[id]', { id: 'event-red-cliffs' });
const section = route('detail/[id]', { id: 'event-red-cliffs', section: '2' });
const chapter = route('detail/[id]', { id: 'chapter-1', block: '3' });
const chapter2 = route('detail/[id]', { id: 'chapter-2' });
const map = route('unit', { topic: 'tang', view: 'early-map', anchor: 'a' });
const overview = route('unit', { topic: 'tang' });
const map2 = route('unit', { topic: 'tang', view: 'early-map', anchor: 'b' });
const review = route('review', { relatedId: event.params.id, topic: 'three-kingdoms' });
assert.deepEqual(appStack({index:0,routes:[{name:'__root',key:'root',state:{index:1,routes:[tabs,shun]}}]}),[tabs,shun]);
let checks = 0;
function expect(stack, target, expected) { assert.deepEqual(planNavigation(stack, target), expected); checks++; }
const push = { action: 'push' }, replace = { action: 'replace' }, stay = { action: 'stay' };
expect([tabs], shun, push);
expect([tabs, search], shun, push);
expect([tabs, shun], shun, stay);
expect([tabs, search, shun], yao, replace);
expect([tabs, search, yao], shun, replace);
expect([tabs, event], shun, replace);
expect([tabs, shun], event, replace);
expect([tabs, event], section, replace);
expect([tabs, section], event, stay);
expect([tabs, event], chapter, push);
expect([tabs, event, chapter], chapter2, replace);
expect([tabs, event, chapter], event, { action: 'pop', count: 1 });
expect([tabs, event], map, push);
expect([tabs, event, map], event, { action: 'pop', count: 1 });
expect([tabs, map, event], map, { action: 'pop', count: 1 });
expect([tabs, overview], map, push);
expect([tabs, overview, map], map2, replace);
expect([tabs, overview, map], overview, { action: 'pop', count: 1 });
expect([tabs, event], review, push);
expect([tabs, event, review], event, push);
expect([tabs, event, review, shun], event, replace);
expect([tabs, event, search], event, push);
expect([tabs, event, review, event], review, { action: 'pop', count: 1 });
const anotherReview = route('review',{relatedId:'event-guandu'});
expect([tabs, event, review, shun, anotherReview, event], review, { action: 'pop', count: 3 });
expect([tabs, search, event, review, shun], search, { action: 'pop', count: 3 });
expect([tabs, event, chapter, map], event, { action: 'pop', count: 2 });
assert.deepEqual(resolveDestination('/detail/event-red-cliffs?section=2&q=%E8%B5%A4%E5%A3%81'), {
  name: 'detail/[id]', params: { id: 'event-red-cliffs', section: '2', q: '\u8d64\u58c1' }
});
for (const href of ['https://a.test/', '//a.test/', '/bad', '/detail/%ZZ']) assert.equal(resolveDestination(href), null);
const tabPaths = [['/','index'],['/people','people'],['/chapters','chapters'],['/practice','practice'],['/me','me']];
for (const [origin,tab] of tabPaths) {
  const selected = {...tabs,tab};
  for (const [target,targetTab] of tabPaths) {
    const destination = resolveDestination(target);
    assert.equal(destination.tab,targetTab);
    expect([selected],destination,tab===targetTab?stay:{action:'tab'});
    expect([selected,shun],destination,{action:'tab'});
  }
  assert.equal(appStack({index:1,routes:[{...tabs,state:{index:1,routes:[{name:'index'},{name:tab}]}},shun]})[0].tab,tab);
}
console.log('Navigation policy:', checks, 'stack decisions; deep-link parameters and offline allowlist passed.');
