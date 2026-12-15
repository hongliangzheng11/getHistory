import { reigns } from './cast';
// Parentage and regnal sequence are deliberately independent. A restored ruler
// can occupy two positions in the sequence while having just one family node.
export const succession = reigns.filter((r) => !r.id.startsWith('yang'));
export const names: Record<string, string> = Object.fromEntries(succession.map((r) => [r.id, r.name]));
Object.assign(names, {
  'li-jiancheng': '李建成',
  'li-yuanji': '李元吉',
  'queen-zhangsun': '长孙皇后',
  chengqian: '李承乾',
  'li-tai': '李泰',
  'empress-wei': '韦皇后',
  'taiping-princess': '太平公主',
  'yang-yuhuan': '杨玉环',
  'wu-zetian': '武则天',
});
export const children: Record<string, string[]> = {
  liyuan: ['li-jiancheng', 'li-shimin', 'li-yuanji'],
  'li-shimin': ['chengqian', 'li-tai', 'li-zhi'],
  'li-zhi': ['tang-zhong', 'li-dan', 'taiping-princess'],
  'tang-zhong': ['li-chongmao'],
  'li-dan': ['li-longji'],
  'li-longji': ['li-heng'],
  'li-heng': ['li-yu'],
  'li-yu': ['li-kuo'],
  'li-kuo': ['li-song'],
  'li-song': ['li-chun'],
  'li-chun': ['li-heng-mu', 'li-chen'],
  'li-heng-mu': ['li-zhan', 'li-ang', 'li-yan'],
  'li-chen': ['li-cui'],
  'li-cui': ['li-xuan', 'li-ye'],
  'li-ye': ['li-zhu'],
};
export const couples: [string, string, string][] = [
  ['li-shimin', 'queen-zhangsun', '皇后'],
  ['li-zhi', 'wu-zetian', '皇后，后称帝'],
  ['tang-zhong', 'empress-wei', '皇后'],
  ['li-longji', 'yang-yuhuan', '贵妃'],
];
const mothers: Record<string, string[]> = {
  'queen-zhangsun': children['li-shimin'],
  'wu-zetian': children['li-zhi'],
};
export const roles: Record<string, string> = {
  'li-jiancheng': '原太子',
  'li-shimin': '秦王 → 太子',
  'li-yuanji': '齐王',
  chengqian: '原太子，被废',
  'li-tai': '魏王',
  'li-zhi': '晋王 → 太子',
  'tang-zhong': '太子，后复位',
  'li-dan': '曾为皇嗣，后复位',
  'li-longji': '皇太子',
  'li-heng': '太子，灵武即位',
  'li-chen': '皇太叔',
  'li-chongmao': '温王 → 太子',
  'taiping-princess': '高宗与武后之女',
};
export const familyNotes: Record<string, string> = {
  liyuan: '窦氏生建成、世民、元吉等，唐立国后追尊为太穆皇后。建成原为太子，626年宫变后世民改立。',
  'li-shimin': '长孙皇后生承乾、泰、治。643年废承乾，李泰失去争储机会，晋王李治成为太子。',
  'li-zhi':
    '高宗先立王皇后，655年改立武氏。储位曾先后属于李忠、李弘、李贤，最后由李显继承。李贤和李显是两个人。',
  'wu-zetian': '她既是高宗皇后，又以周朝皇帝的身份执政。儿子李显、李旦都曾两次在位。',
  'tang-zhong': '684年被废，698年再立为皇太子，705年复位。韦后并非少帝李重茂的生母。',
  'li-dan': '690年降为皇嗣，710年在少帝之后复位。712年传位给李隆基，最初仍保留部分权力。',
  'li-longji': '杨玉环的位号为贵妃。肃宗李亨生母为杨良媛，后追尊元献皇后，两人同姓，身份不同。',
  'li-heng-mu': '三位儿子敬宗、文宗、武宗先后登基，接下来皇位转到了穆宗的弟弟宣宗。',
  'li-chen': '武宗病重时，叔父光王李忱被立为皇太叔。皇位从侄辈回到了叔辈。',
  'li-ye': '900年一度被幽禁，李裕短暂被立。次年昭宗复位。本图沿用本纪主线，在本条补记这次中断。',
};
export function familyOf(id: string) {
  const father = Object.keys(children).find((k) => children[k].includes(id));
  const mother = Object.keys(mothers).find((k) => mothers[k].includes(id));
  const couple = couples.find(([a, b]) => a === id || b === id);
  const spouse = couple ? (couple[0] === id ? couple[1] : couple[0]) : undefined;
  const siblings = father ? children[father].filter((k) => k !== id) : [];
  const turns = succession.flatMap((r, i) =>
    r.id === id
      ? [
          {
            r,
            before: succession[i - 1],
            after: succession[i + 1],
            restored: succession.slice(0, i).some((t) => t.id === id),
          },
        ]
      : [],
  );
  return {
    father,
    mother,
    spouse,
    spouseTitle: couple?.[0] === id ? couple[2] : '夫君',
    siblings,
    offspring: children[id] ?? mothers[id] ?? [],
    turns,
  };
}
