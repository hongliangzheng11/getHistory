import type { Person } from "./shiji";
import type { HistorySource } from "./history";

export const auditPeople: Person[]=[
  {
    "id": "person-audit-jiaqing",
    "type": "person",
    "name": "嘉庆帝",
    "era": "清",
    "role": "君主",
    "initial": "嘉",
    "color": "#635939",
    "summary": "爱新觉罗·颙琰，乾隆帝之子，1796年即位，1799年亲政。",
    "biography": [
      "爱新觉罗·颙琰是乾隆帝之子，1796年接受传位并改元嘉庆；乾隆以太上皇身份继续处理重要政务，1799年去世后嘉庆亲政。",
      "即位初期川楚陕等地爆发白莲教起事，清廷长期调动财政资源镇压。嘉庆查办和珅及部分军需贪腐案件，试图整顿朝廷政治。",
      "嘉庆时期仍出现地方社会矛盾和对外贸易问题。1820年嘉庆去世，绵宁继位，次年改元道光。"
    ],
    "eventIds": [
      "event-audit-qing-jiaqing"
    ],
    "chapterIds": [],
    "sourceIds": [
      "audit-jiaqing-person"
    ],
    "readingNote": "区分1796年即位与1799年亲政；主要战事及收束年代存在口径差异。"
  },
  {
    "id": "person-audit-zhu-de",
    "type": "person",
    "name": "朱德",
    "era": "近现代",
    "role": "军事统帅",
    "initial": "朱",
    "color": "#635939",
    "summary": "1886—1976年，参与南昌起义与井冈山会师，后任红军及八路军重要军事领导。",
    "biography": [
      "1886年生于四川仪陇，曾在云南陆军讲武堂接受军事教育，并参与辛亥革命后的军事政治活动。",
      "1922年加入中国共产党。1927年参与南昌起义，起义受挫后与陈毅等保存部分力量，继续在地方开展组织活动。",
      "1928年与毛泽东领导的力量在井冈山会合，参与红军及根据地建设。后任中国工农红军总司令、八路军总指挥及其他职务，1976年去世。"
    ],
    "eventIds": [
      "event-audit-nanchang-august",
      "event-audit-jinggangshan",
      "event-audit-long-march",
      "event-war-resistance"
    ],
    "chapterIds": [],
    "sourceIds": [
      "audit-zhude-person",
      "audit-ccp-centennial"
    ],
    "readingNote": "本档案以1911—1949年历史脉络为重点，不将组织集体活动全部归为个人决定。"
  },
  {
    "id": "person-audit-he-long",
    "type": "person",
    "name": "贺龙",
    "era": "近现代",
    "role": "军事统帅",
    "initial": "贺",
    "color": "#635939",
    "summary": "1896—1969年，参与北伐及南昌起义，参与领导湘鄂西根据地和红二方面军。",
    "biography": [
      "1896年生于湖南桑植，曾参与地方军事活动并在国民革命军中任职，1926年参加北伐。",
      "1927年参与领导南昌起义，担任起义军总指挥，同年加入中国共产党。此后参与组织湘鄂西等地革命力量和根据地建设。",
      "后参加红军长征、抗日战争和解放战争，中华人民共和国成立后曾任政务与军事领导职务，1969年去世。"
    ],
    "eventIds": [
      "event-audit-nanchang-august",
      "event-audit-long-march",
      "event-war-resistance"
    ],
    "chapterIds": [],
    "sourceIds": [
      "audit-he-long-person",
      "audit-he-long-archive"
    ],
    "readingNote": "1938年党员登记表为其自身回顾经历的原始文献，需结合党史纪事阅读。"
  },
  {
    "id": "person-audit-zhang-wentian",
    "type": "person",
    "name": "张闻天",
    "era": "近现代",
    "role": "政治人物",
    "initial": "张",
    "color": "#635939",
    "summary": "1900—1976年，中国共产党早期领导人之一，参与遵义会议后的领导调整。",
    "biography": [
      "1900年出生，1919年参加五四运动，1925年加入中国共产党。1933年进入江西中央革命根据地，参与中共中央工作。",
      "1934年随中央红军长征，1935年参加遵义会议，随后担任中央总负责人，参与领导方针和组织调整。其任职经历有助于理解遵义会议后的集体决策过程。",
      "中华人民共和国成立后从事外交工作，曾任驻苏联大使与外交部副部长，1976年去世。"
    ],
    "eventIds": [
      "event-audit-long-march"
    ],
    "chapterIds": [],
    "sourceIds": [
      "audit-zhang-wentian-person",
      "audit-ccp-ndrc"
    ],
    "readingNote": "1935年的领导权变化具有过程性，不能理解为一次会议完成所有领导分工。"
  }
];
export const auditPersonSources: HistorySource[]=[
  {
    "id": "audit-jiaqing-person",
    "title": "故宫博物院·嘉庆皇帝",
    "url": "https://www.dpm.org.cn/court/lineage/226238.html",
    "publisher": "故宫博物院",
    "note": "颙琰即位、亲政、在位政治事件与道光继位。"
  },
  {
    "id": "audit-zhude-person",
    "title": "从云南陆军讲武堂到南昌起义的朱德",
    "url": "https://www.ynds.yn.gov.cn/html/dangshirenwu/2017/7/3/fa488460-bfac-4cd3-a656-62f49a6c7dd5.html",
    "publisher": "中共云南党史网",
    "note": "朱德早年军事教育、南昌起义、湘南及井冈山衔接。"
  },
  {
    "id": "audit-he-long-person",
    "title": "贺龙生平",
    "url": "https://www.bjwmb.gov.cn/kz2025/yxsj/10100297.html",
    "publisher": "北京市文明办",
    "note": "生卒、北伐、南昌起义、后续军政经历。"
  },
  {
    "id": "audit-he-long-archive",
    "title": "见证初心的党员登记表",
    "url": "https://www.mod.gov.cn/gfbw/gfjy_index/js_214151/4884522.html?big=fan",
    "publisher": "中华人民共和国国防部（解放军报）",
    "note": "1938年贺龙党员登记表及对起义经历的回顾。"
  },
  {
    "id": "audit-zhang-wentian-person",
    "title": "张闻天",
    "url": "https://www.wxlx.gov.cn/doc/2016/08/22/1956992.shtml",
    "publisher": "无锡市梁溪区人民政府",
    "note": "生卒、党内经历、遵义会议、外交工作。"
  }
];
