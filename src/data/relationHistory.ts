import { auditedPersonRelationRows, relationPair } from './personRelations';
import { eventContracts, eventContractById, type EventContract } from './eventContract';
import { canonicalPersonId } from './personIdentity';
import { articleAuditFor, type AuditSource } from './contentAudit';

type Stage = {
  event: string;
  label: string;
  summary: string;
  // A specific audited claim on this event, only when it actually supports
  // the described phase. Otherwise use the two-person audit's own source.
  claimIds?: string[];
};
const phase = (event: string, label: string, summary: string, ...claimIds: string[]): Stage =>
  ({ event, label, summary, claimIds });

// Curated contact phases, not inferred from a shared cast, a person's lifetime,
// or the first event in which the library mentions them. An event's broad date
// is its reading context, not an exact date of first contact.
export const relationPhases: Record<string, Stage[]> = {
  'liubei/sunquan': [
    phase('red-cliffs', '联合抗曹', '孙权派周瑜、程普等与刘备合作，在赤壁对抗曹军。', 'qh-2'),
    phase('xiangshui', '利益冲突与议和', '孙权要求荆州而刘备不肯；随后双方议和，划分荆州部分郡域。', 'qh-1', 'qh-2'),
    phase('jingzhou', '联盟破裂', '孙权取得荆州，关羽随后身亡。与赤壁时期的合作局面不同。', 'qh-2'),
    phase('yiling', '军事对抗', '刘备率军东进，孙权任陆逊指挥抵御。', 'qh-1'),
  ],
  'caocao/liubei': [
    phase('xuzhou', '合作', '刘备曾依附曹操，并共同攻打吕布。'),
    phase('guandu', '转为对立', '刘备据下邳反曹，后来与袁绍联系。'),
    phase('red-cliffs', '军事对抗', '刘备联合孙权抗曹。', 'qh-2'),
  ],
  'caocao/guanyu': [
    phase('guandu', '一度归附，随后离开', '关羽一度归曹操，受任偏将军，随后离开曹操归刘备。'),
  ],
  'caocao/yuanshao': [
    phase('guandu', '军事对抗', '两军在官渡对峙，曹操袭击袁军运粮部队。'),
  ],
  'sunquan/zhouyu': [
    phase('red-cliffs', '委任统军', '孙权决定联合刘备，派周瑜、程普率军迎战。', 'qh-2'),
  ],
  'sun-ce/sunquan': [
    phase('sun-jiangdong', '兄弟间权力交接', '孙策临终交付印绶，孙权接掌江东。'),
  ],
  'liubang/xiangyu': [
    phase('hongmen', '合力抗秦后产生矛盾', '刘邦向项羽陈说此前合力抗秦的经历；双方围绕入关后的政治安排产生冲突。', 'qh-1'),
    phase('gaixia', '争夺政权', '楚汉双方争夺政权，项羽在垓下陷入包围。'),
  ],
  'hanxin/xiaohe': [
    phase('hanxin-appointed', '追荐任将', '萧何追寻离营的韩信，向刘邦推荐他出任大将。', 'qh-2', 'qh-3'),
  ],
  'hanxin/liubang': [
    phase('hanxin-appointed', '任命大将', '汉王采纳萧何的建议，拜韩信为大将。', 'qh-3'),
  ],
  'hanxin/zhanger': [
    phase('jingxing', '共同领军', '韩信与张耳共同领兵攻赵。', 'qh-1'),
  ],
  'xiangyu/yingbu': [
    phase('chu-partition', '分封', '项羽分封诸侯，英布受封九江王。', 'qh-4'),
    phase('ae-chu-yingbu', '转向汉方', '英布不应调兵，与楚发生冲突，随后归汉。', 'qh-2', 'qh-3'),
  ],
  'liushan/zhugeliang': [
    phase('baidi-reunion', '托孤', '刘备病重时将后事托付给诸葛亮。', 'qh-1'),
    phase('me-shu-governance', '辅政', '刘禅继位后奉诸葛亮辅政。', 'qh-1'),
  ],
  'simayi/zhugeliang': [
    phase('northern-expeditions', '军事对抗', '诸葛亮再次出祁山，司马懿率魏军抵御。'),
  ],
  'li-shimin/li-zhi': [
    phase('prince-zhi', '父子与储位', '唐太宗与群臣商议立李治为太子。', 'ts-3'),
    phase('gaozong', '帝位继承', '唐太宗去世，太子李治继位。', 'ts-1'),
  ],
  'li-shimin/xuanzang': [
    phase('xuanzang', '支持译经', '玄奘归国后主持译经，唐太宗为译经作序。'),
  ],
  'hu-weiyong/zhu-yuanzhang': [
    phase('hongwu-government', '从重用到处死', '朱元璋曾重用胡惟庸并任其为丞相，后在胡惟庸案中将其处死。案件中的罪名指控须与可证事实分开。'),
  ],
  'kangxi/shi-lang': [
    phase('taiwan-prefecture', '委任经略台湾', '康熙帝任施琅为水师提督，命其经略台湾。'),
  ],
  'qin-xiaogong/shangyang': [
    phase('shang-yang', '任用变法', '秦孝公任用商鞅，讨论并推行变法。'),
  ],
  'qinshihuang/wang-jian': [
    phase('qin-unification', '任用将领', '王翦受秦王嬴政之命攻赵、燕、楚。'),
  ],
  'li-shimin/wei-zheng': [
    phase('xuanwu', '政治转折', '玄武门之变后，李世民起用曾在东宫任职的魏征。', 'ts-4'),
    phase('zhenguan', '君臣与进谏', '魏征在贞观时期继续向唐太宗进谏。', 'ts-2'),
  ],
  'fanli/goujian': [
    phase('sp-kuaiji', '从拒谏到接受建议', '传世史书称勾践最初未听范蠡劝告；兵败后接受其求和建议。'),
    phase('sp-changdan', '共同筹划恢复越国', '会稽危机后，两人共同谋划恢复越国。'),
  ],
  'goujian/sp-592b-5dee': [
    phase('sp-kuaiji', '军事对抗与求和', '勾践兵败后在会稽请和，吴越关系暂时转为求和局面。'),
    phase('wu-yue', '战争终局', '越国最终灭吴，夫差身亡。', 'claim-1', 'claim-2'),
  ],
  'goujian/sp-6587-79cd': [
    phase('sp-kuaiji', '派遣外交', '勾践在会稽受困时派文种经吴太宰伯嚭求和。'),
    phase('sp-changdan', '委托国政', '传世史书记勾践将国政交给文种处理。', 'claim-2'),
  ],
  'goujian/wuzixu': [
    phase('sp-kuaiji', '政治对立', '伍子胥反对吴王放过勾践，后来仍多次劝吴王注意越国威胁。'),
  ],
  'confucius/sp-9c81-5b9a-516c': [
    phase('sp-jiagu', '任职与外交', '鲁定公任用孔子；夹谷会盟时孔子摄相事。'),
  ],
  'hanxin/xiangyu': [
    phase('hanxin-appointed', '从楚转汉', '韩信先追随项梁，后在项羽部下任职，随后离楚归汉。', 'qh-1'),
  ],
  'hanxin/kuai-tong': [
    phase('hanxin-qi', '出谋与决策', '韩信听取蒯通建议，改变原先停止攻齐的决定。', 'qh-2'),
  ],
  'hanxin/li-zuoche': [
    phase('jingxing', '交战方转为问策', '赵方败后，韩信礼待李左车并向其问策；不能据此称为固定师生关系。', 'qh-4'),
  ],
  'chenping/liubang': [
    phase('ae-chu-chenping', '归汉与任用', '陈平先事魏、楚，后归汉；刘邦经推荐任用陈平。', 'qh-1', 'qh-2'),
  ],
  'lisi/qinshihuang': [
    phase('qin-unification', '献策与任用', '李斯曾向秦王献兼并之策，并受任长史、客卿。'),
    phase('ae-qin-books', '政策建议', '统一后李斯针对分封讨论提出限制部分私学典籍的建议。', 'qh-1', 'qh-2'),
  ],
  'jingke/qinshihuang': [
    phase('jingke', '行刺记载', '传世史书记录荆轲行刺秦王未成；不据此认定后来文学作品中的细节。', 'claim-1'),
  ],
  'wudi/zhangqian': [
    phase('western-envoy', '受命出使', '汉武帝时期招募出使月氏的人选，张骞应募出使。'),
  ],
  'li-jiancheng/li-shimin': [
    phase('xuanwu', '兄弟与储位冲突', '李建成为李世民同母兄长，两人发生储位竞争；玄武门之变中李建成被杀。', 'ts-1', 'ts-2'),
  ],
  'chengqian/li-shimin': [
    phase('prince-zhi', '储位变更', '李承乾曾为皇太子；储位竞争后，贞观十七年被废。', 'ts-1', 'ts-2'),
  ],
  'li-shimin/li-tai': [
    phase('prince-zhi', '储位竞争与贬黜', '李泰曾封魏王，与李承乾争储；两人随后同被黜。', 'ts-1', 'ts-2'),
  ],
  'li-shimin/liyuan': [
    phase('xuanwu', '父子间帝位交接', '玄武门之变后，李世民立为太子，随后接受李渊禅位。', 'ts-3'),
  ],
  'du/li-shimin': [
    phase('zhenguan', '幕僚进入中枢', '杜如晦原为秦王府谋臣，后来进入贞观朝廷并参与政务。', 'ts-1'),
  ],
  'li-zhi/wu-zetian': [
    phase('empress', '皇后册立', '唐高宗永徽六年立武氏为皇后。', 'ts-2'),
    phase('two-saints', '政治参与加深', '高宗后期武后参与军国政务；高宗与武后分别称天皇、天后。', 'ts-1', 'ts-3'),
  ],
  'tang-zhong/wu-zetian': [
    phase('regency', '母子与废立', '高宗去世后中宗李显即位，武后临朝，随后废中宗。', 'ts-2'),
    phase('shenlong', '复位', '神龙元年政变，中宗复位，唐朝国号恢复。', 'ts-2'),
  ],
  'li-dan/wu-zetian': [
    phase('regency', '母子与册立', '武后废中宗后立李旦为帝。', 'ts-2'),
    phase('wu-zhou', '皇帝降为皇嗣', '武后改国号为周；李旦由皇帝降为皇嗣。', 'ts-1'),
  ],
  'pei-yan/wu-zetian': [
    phase('regency', '合作转为冲突', '裴炎曾与武后共同决定废中宗，后来建议还政并与武后发生冲突，遭到处死。', 'ts-2', 'ts-3'),
  ],
  'chen-youliang/zhu-yuanzhang': [
    phase('ming-founding', '军事对抗', '朱元璋与陈友谅争夺长江中下游控制权，鄱阳湖交战后陈友谅败亡。', 'ts-1'),
  ],
  'guo-zixing/zhu-yuanzhang': [
    phase('ming-founding', '投奔与任用', '朱元璋投奔郭子兴所部，被纳为亲兵，后来逐渐取得军职。'),
  ],
  'lan-yu/zhu-yuanzhang': [
    phase('hongwu-government', '任用与后来案杀', '蓝玉在洪武朝取得军功并受重用，后来在蓝玉案中被杀。案件指控不能等同于独立证实的事实。'),
  ],
  'kangxi/wu-sangui': [
    phase('three-feudatories', '从封藩到敌对', '清廷决定撤藩后，吴三桂起兵反清，双方由封藩君臣转为敌对。'),
  ],
  'kangxi/songgotu': [
    phase('ae-nerchinsk', '委派交涉', '康熙帝派索额图、佟国纲等与俄方商议边界，索额图参与尼布楚交涉。'),
  ],
  'tian-wenjing/yongzheng': [
    phase('qing-reform', '任用及政治支持', '雍正帝重用田文镜整顿地方吏治；田文镜遭弹劾时，皇帝多予支持。'),
  ],
  'yongzheng/zhang-tingyu': [
    phase('qing-reform', '中枢任职', '雍正帝任张廷玉为中枢大臣，设军机房时令其与允祥等办理事务。'),
  ],
  'sun-yat-sen/yuan-shikai': [
    phase('republic-start', '制度交接', '孙中山辞去临时大总统职务，袁世凯经选举继任；此为政权交接，不能因此推定私人关系。'),
  ],
  'chiang-kai-shek/sun-yat-sen': [
    phase('first-cooperation', '军校任命', '孙中山主持筹建黄埔军校，蒋介石担任校长。', 'root-3'),
  ],
  'chiang-kai-shek/zhou-enlai': [
    phase('first-cooperation', '军校任职', '蒋介石任黄埔军校校长，周恩来曾任政治部主任。'),
    phase('xian-incident', '政治交涉', '西安事变后，中共派周恩来等赴西安谈判。', 'root-2', 'root-3'),
  ],
  'chiang-kai-shek/zhang-xueliang': [
    phase('xian-incident', '扣留与和平解决', '张学良与杨虎城扣留蒋介石；经谈判蒋被释放，张学良陪同返回。', 'root-2', 'root-4'),
  ],
  'chiang-kai-shek/mao-zedong': [
    phase('chongqing-talks', '战后政治谈判', '蒋介石多次邀请毛泽东赴重庆，双方讨论战后政治安排，并签署双十协定，仍有分歧。', 'root-2', 'root-3'),
  ],
  'audit-zhu-de/mao-zedong': [
    phase('audit-jinggangshan', '井冈山会师', '朱德、陈毅所领部队与毛泽东部队会师，成立工农革命军第四军。', 'root-2'),
  ],
  'audit-zhang-wentian/mao-zedong': [
    phase('audit-long-march', '组织分工变化', '遵义会议增选毛泽东为常委，后续会议决定由张闻天负总责。', 'root-3'),
  ],
};

// Build once from the explicit event cast. This is a reading index, not an edge
// generator: relation rows still come solely from the reviewed two-person data.
const personEventIndex = new Map<string, EventContract[]>();
for (const event of eventContracts) {
  for (const id of new Set(event.personIds)) {
    const key = canonicalPersonId(id);
    const rows = personEventIndex.get(key);
    if (rows) rows.push(event);
    else personEventIndex.set(key, [event]);
  }
}
const eventOrder = (a: EventContract, b: EventContract) =>
  (a.time.sortKey ?? Infinity) - (b.time.sortKey ?? Infinity);

function uniqueSources(sources: readonly AuditSource[]) {
  return [...new Map(sources.map(source => [source.url + '|' + source.locator, source])).values()];
}

export function relationHistory(subject: string) {
  const id = canonicalPersonId(subject);
  if (!id.startsWith('person-')) return [];
  const rows = auditedPersonRelationRows(id);
  const personEvents = personEventIndex.get(id) ?? [];
  return rows.map(row => {
    const key = relationPair(id.slice(7), row.id.slice(7));
    const changes = (relationPhases[key] ?? []).flatMap(stage => {
      const event = eventContractById.get('event-' + stage.event);
      // An event cast alone must never promote an uncertain pair into a phase.
      if (!event || row.audit?.disposition !== 'verified' || row.audit.contextOnly) return [];
      const auditClaims = (stage.claimIds ?? []).flatMap(claimId => {
        const claim = articleAuditFor(event.id)?.claims.find(item => item.id === claimId && item.disposition === 'verified');
        return claim ? [{ id: claimId, title: claim.sectionTitle, sources: claim.sources }] : [];
      });
      if (stage.claimIds && auditClaims.length !== stage.claimIds.length) return [];
      const sources = uniqueSources([...auditClaims.flatMap(claim => claim.sources), ...row.audit.sources]);
      if (!sources.length) return [];
      return [{ ...stage, event: event.event, time: event.time, sources, sectionTitle: auditClaims[0]?.title }];
    });
    const shared = personEvents.filter(event => event.personIds.some(person => canonicalPersonId(person) === row.id))
      .sort(eventOrder);
    return { ...row, changes, shared };
  }).sort((a,b) => Number(!!a.audit?.contextOnly) - Number(!!b.audit?.contextOnly) ||
    b.changes.length - a.changes.length);
}

