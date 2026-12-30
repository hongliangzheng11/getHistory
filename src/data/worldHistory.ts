const met = 'https://www.metmuseum.org/';
const roman = met + 'essays/the-roman-empire-27-b-c-393-a-d';
const abbassid = met + 'ja/essays/the-art-of-the-abbasid-period-750-1258';
const franks = 'https://82nd-and-fifth.metmuseum.org/toah/ht/06/euwf.html';
const japan = 'https://resources.metmuseum.org/resources/metpublications/pdf/Art_of_the_Samurai_Japanese_Arms_and_Armor_1156_1868.pdf#page=39';

export type WorldEntry = {
  start: number;
  end: number;
  region: string;
  title: string;
  detail: string;
  source: string;
  url: string;
};

function entry(start: number, end: number, region: string, title: string, detail: string, source: string, url: string): WorldEntry {
  return { start, end, region, title, detail, source, url };
}

// Year ranges identify the period covered by the source. Point events are
// displayed only in their own year, including when the user scrolls past them.
export const worldHistory = [
  entry(-431,-404,'希腊','伯罗奔尼撒战争','雅典与斯巴达及其盟友交战，战争以雅典失败告终。','大都会艺术博物馆 · 希腊艺术年表，前431—前404年','https://resources.metmuseum.org/resources/metpublications/pdf/Greek_Art_From_Prehistoric_to_Classical.pdf#page=232'),
  entry(-27,-27,'罗马','屋大维获得奥古斯都称号','罗马元老院授予屋大维“奥古斯都”称号。','大都会艺术博物馆 · 罗马帝国，公元前27年',roman),
  entry(193,235,'罗马','塞维鲁王朝','塞普蒂米乌斯·塞维鲁于193年建立新王朝。235年，末代皇帝亚历山大·塞维鲁遇害。','大都会艺术博物馆 · 罗马帝国，塞维鲁王朝段',roman),
  entry(235,284,'罗马','军人皇帝时期','从亚历山大·塞维鲁遇害到戴克里先即位，皇位多次易手。','大都会艺术博物馆 · 罗马帝国，235—284年',roman),
  entry(330,330,'东地中海','君士坦丁堡','君士坦丁在博斯普鲁斯海峡边的拜占庭城建立新都，城名改为君士坦丁堡。','大都会艺术博物馆 · 罗马帝国，330年',roman),
  entry(395,395,'罗马','帝国东西分治','狄奥多西一世去世后，两位儿子分别统治帝国东西两部。','大都会艺术博物馆 · 罗马帝国，395年',roman),
  entry(750,1258,'西亚','阿拔斯王朝','阿拔斯王朝取代倭马亚王朝，政治与文化中心逐渐转向伊拉克。','大都会艺术博物馆 · 阿拔斯时期的艺术，导言',abbassid),
  entry(751,987,'西欧','加洛林王朝（法兰克及西法兰克）','751年丕平建立加洛林王朝。843年法兰克王国分为三部分；987年为西法兰克加洛林王朝的终点。','大都会艺术博物馆 · 法国年表，751—987年',franks),
  entry(762,762,'西亚','巴格达建城','阿拔斯王朝在伊拉克营建新都巴格达。','大都会艺术博物馆 · 阿拔斯时期的艺术，762年',abbassid),
  entry(800,800,'西欧','查理曼加冕','圣诞节，教宗利奥三世在罗马为查理曼加冕。','大都会艺术博物馆 · 法国年表，800年',franks),
  entry(843,843,'西欧','凡尔登条约','路易、查理和洛泰尔分别取得法兰克王国的东部、西部和中部。','大都会艺术博物馆 · 法国年表，843年',franks),
  entry(1066,1066,'英格兰','黑斯廷斯战役','英格兰国王哈罗德战败身亡，诺曼人取得英格兰的统治权。','大都会艺术博物馆 · 英国与爱尔兰年表，1066年',met+'pt/toah/ht/07/euwb'),
  entry(1204,1204,'东地中海','君士坦丁堡陷落','第四次十字军东征期间，西欧骑士攻陷拜占庭首都。','大都会艺术博物馆 · 巴尔干半岛年表，1204年','https://artistproject.metmuseum.org/toah/ht/07/eusb.html'),
  entry(1453,1453,'东地中海','奥斯曼军队攻占君士坦丁堡','穆罕默德二世攻占拜占庭帝国的首都。','大都会艺术博物馆 · 奥斯曼帝国，1453年',met+'it/learn/educators/curriculum-resources/art-of-the-islamic-world/unit-five/chapter-two/the-ottoman-empire'),
  entry(1603,1868,'日本','德川幕府时期','以1603年德川家康受任征夷大将军、在江户建立幕府为起点。部分年代分期采用1615年起点；1867—1868年政权交接，明治维新展开。','大都会艺术博物馆 · 日本武士的艺术，江户时代',japan),
  entry(1776,1776,'北美','美国《独立宣言》','7月4日，大陆会议通过《独立宣言》。','美国国家档案馆 · 独立宣言，1776年','https://www.archives.gov/milestone-documents/declaration-of-independence'),
  entry(1789,1789,'法国','攻占巴士底狱','7月14日，巴黎民众攻占巴士底狱。','凡尔赛宫 · 1789年7月14日攻占巴士底狱','https://www.chateauversailles.fr/ressources-pedagogiques/vie-politique/revolution-francaise/prise-bastille-14-juillet-1789'),
  entry(1868,1868,'日本','明治维新','幕府统治结束，明治天皇恢复亲政。','大都会艺术博物馆 · 日本武士的艺术，江户时代末期',japan),
  entry(1914,1914,'欧洲','第一次世界大战爆发','奥匈帝国对塞尔维亚宣战后，战争迅速扩大。英国于8月4日对德国宣战。','帝国战争博物馆 · 1914年8月4日资料，第1页及第3页','https://www.iwm.org.uk/sites/default/files/press-release/4_August_1914_Factsheet.pdf#page=1'),
  entry(1945,1945,'国际组织','《联合国宪章》签署与生效','6月26日在旧金山签署，10月24日生效。','联合国 · 联合国宪章，正文前介绍','https://www.un.org/en/about-us/un-charter'),
];
export const worldAt = (year: number) => Number.isInteger(year) && year !== 0 ? worldHistory.filter(row => year >= row.start && year <= row.end) : [];
