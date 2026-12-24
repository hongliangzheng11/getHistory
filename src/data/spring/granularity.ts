// Editorial reading hierarchy only; IDs, dates, sources and learning state remain unchanged.
export type SpringGranularity = 'major' | 'event' | 'reading';

export const springGranularityMeta: Record<SpringGranularity, { label: string; description: string }> = {
  major: { label: '重大节点', description: '改变政治格局、大国关系或长期制度的历史转折' },
  event: { label: '具体事件', description: '有独立时间、参与者或结果的事件' },
  reading: { label: '延伸研读', description: '关联主事、人物轶事、长期背景或史料辨析' },
};

export const springGranularityById: Readonly<Record<string, SpringGranularity>> = {
  'event-eastward-move': 'major', // 平王东迁，列国护送
  'event-sp-fengqin': 'major', // 秦从西陲大夫列为诸侯
  'event-sp-zhengdong': 'event', // 郑人如何在东方立足
  'event-sp-jinwenhou': 'event', // 晋文侯辅周与晋国的地位
  'event-sp-qinwen': 'event', // 秦文公经营岐西
  'event-sp-quwo': 'event', // 晋国分出曲沃一支
  'event-sp-jing': 'reading', // 武姜为共叔段请封
  'event-sp-yan': 'event', // 郑伯克段于鄢
  'event-sp-ying': 'reading', // 颍考叔劝庄公见母
  'event-sp-zhi': 'event', // 周郑交质与收割王田
  'event-sp-zhouyu': 'event', // 州吁弑君，石碏借陈讨乱
  'event-sp-ge': 'reading', // 伐许时的争车与伤亡
  'event-sp-xuge': 'major', // 繻葛之战，周王中箭
  'event-sp-zhengtu': 'event', // 祭仲被胁与郑国争位
  'event-sp-qilu': 'event', // 鲁桓公死于齐国
  'event-sp-wuzhi': 'event', // 瓜期失信与齐襄公遇害
  'event-sp-xiaobai': 'event', // 小白与公子纠争先入齐
  'event-sp-bao': 'reading', // 鲍叔牙为何举荐政敌
  'event-sp-guan': 'reading', // 管仲如何把富国与会盟连起来
  'event-sp-changshao': 'event', // 长勺之战与曹刿论战
  'event-sp-ke': 'event', // 柯之盟与曹沫索地
  'event-sp-bei': 'event', // 北杏会合诸侯
  'event-qihuan': 'major', // 齐桓公称霸
  'event-sp-yanqi': 'event', // 北援燕国，齐侯割地
  'event-sp-weidi': 'event', // 卫国失都与渡河安置
  'event-sp-xing': 'event', // 诸侯救邢，迁于夷仪
  'event-sp-chq': 'event', // 诸侯为卫筑楚丘
  'event-sp-shaoling': 'major', // 召陵之盟，齐楚各退一步
  'event-sp-kui': 'major', // 葵丘之会，天子赐胙
  'event-sp-guanzi': 'event', // 管仲去世，谁来维持齐政
  'event-sp-qiluan': 'major', // 齐桓公身后诸子争立
  'event-sp-songqi': 'event', // 宋襄公纳齐孝公
  'event-sp-yu': 'event', // 盂地会盟，盟主反被扣押
  'event-sp-hong': 'major', // 泓水之战与宋襄公的选择
  'event-sp-quwudai': 'major', // 曲沃代翼，旁支取代大宗
  'event-sp-liji': 'major', // 骊姬之乱，申生死于新城
  'event-sp-yuGuo': 'event', // 假道伐虢，虞国也亡
  'event-sp-xiqi': 'event', // 奚齐与卓子相继被杀
  'event-sp-di': 'reading', // 重耳居狄，娶季隗
  'event-sp-wulu': 'reading', // 五鹿乞食与齐国安居
  'event-sp-cao': 'reading', // 离齐过曹、宋、郑
  'event-sp-chuqin': 'reading', // 楚廷许诺与秦国联姻
  'event-sp-return': 'major', // 秦送重耳归晋
  'event-sp-xiang': 'event', // 晋文公迎周襄王复位
  'event-sp-songwei': 'event', // 楚围宋，晋决定救援
  'event-jinwen': 'major', // 城濮之战，晋文公称霸
  'event-sp-jiantu': 'event', // 践土之盟，周王册命晋侯
  'event-sp-heyang': 'reading', // 河阳之狩为何这样写
  'event-sp-fan': 'event', // 泛舟之役，秦输粟于晋
  'event-sp-han': 'event', // 韩原交战，秦俘晋惠公
  'event-sp-yuzi': 'event', // 太子圉逃秦
  'event-sp-zhu': 'event', // 烛之武退秦师
  'event-sp-jian': 'reading', // 秦穆公不听蹇叔之谏
  'event-sp-xian': 'reading', // 弦高犒师，郑国有备
  'event-sp-xiao': 'major', // 崤之战与三帅获释
  'event-sp-xirong': 'major', // 由余与秦国西拓
  'event-sp-shangchen': 'event', // 商臣逼父，楚国易君
  'event-sp-ming': 'major', // 楚庄王即位与三年不鸣
  'event-sp-yong': 'event', // 楚饥而庸叛
  'event-sp-ding': 'event', // 问鼎中原，王孙满如何回答
  'event-sp-ruo': 'event', // 若敖氏之乱
  'event-sp-chen': 'event', // 陈国内乱，楚复封陈
  'event-sp-bi': 'major', // 邲之战，晋援郑为何失败
  'event-sp-songchu': 'event', // 宋都被围，华元夜见子反
  'event-sp-an': 'event', // 鞌之战，齐侯脱险
  'event-sp-wujin': 'major', // 巫臣使吴，晋国结交楚国东邻
  'event-sp-first': 'event', // 华元促成晋楚初盟
  'event-sp-yanling': 'event', // 鄢陵之战与楚军退去
  'event-sp-daogong': 'major', // 晋厉公被弑，悼公入立
  'event-sp-xiaoYu': 'event', // 萧鱼之会，郑国暂获喘息
  'event-sp-mibing': 'major', // 向戌再倡弭兵
  'event-sp-xingShu': 'major', // 子产铸刑书，叔向来信
  'event-sp-shui': 'major', // 鲁国初税亩
  'event-sp-sanhuan': 'major', // 鲁作三军，三家分掌
  'event-sp-zhao': 'event', // 鲁昭公出奔齐国
  'event-sp-jiagu': 'event', // 夹谷会盟，孔子相礼
  'event-sp-sandu': 'event', // 堕三都为何半途而止
  'event-story-confucius': 'reading', // 孔子周游列国
  'event-sp-fanlu': 'event', // 冉求促成孔子返鲁
  'event-sp-kongend': 'event', // 孔子去世，弟子守丧
  'event-sp-jizha': 'event', // 季札出使，观乐于鲁
  'event-sp-wuXu': 'event', // 伍氏遭祸，伍子胥出奔
  'event-sp-zhuan': 'event', // 专诸刺王僚，公子光即位
  'event-story-sunwu': 'reading', // 孙武见吴王，哪些细节可考
  'event-sp-boju': 'major', // 柏举之战，吴入郢都
  'event-sp-shen': 'event', // 申包胥赴秦求援
  'event-sp-fuchu': 'event', // 秦救楚，吴师退归
  'event-sp-zuili': 'event', // 槜李之战，阖闾伤重而死
  'event-sp-kuaiji': 'major', // 夫椒败后，勾践退保会稽
  'event-sp-changdan': 'reading', // 尝胆与越国恢复
  'event-sp-ailing': 'event', // 艾陵大捷与伍子胥之死
  'event-sp-huangchi': 'major', // 黄池争长，越军入吴
  'event-sp-liwu': 'event', // 笠泽之战，吴再败
  'event-wu-yue': 'major', // 越灭吴，夫差求和未成
  'event-sp-fanli': 'reading', // 范蠡离越，文种留朝
  'event-sp-dun': 'reading', // 赵盾为何被写成弑君者
  'event-sp-zhaoGu': 'event', // 赵氏遇难与赵武复立
  'event-sp-six': 'major', // 赵氏内讧引发六卿大战
  'event-sp-jinyang': 'major', // 晋阳之围，三家灭智氏
  'event-three-jins': 'major', // 周王命韩赵魏为诸侯
  'event-sp-jinf': 'major', // 晋君失位，晋国最终退出
  'event-sp-wan': 'event', // 陈完奔齐，辞卿为工正
  'event-sp-dou': 'reading', // 田氏以量器收人心
  'event-sp-luangao': 'event', // 田鲍逐栾高
  'event-sp-yang': 'major', // 田乞改立齐君
  'event-sp-jianqi': 'major', // 田常弑简公，专齐政
  'event-sp-tian': 'major', // 田和列侯，田齐获得承认
};

export function getSpringGranularity(id: string): SpringGranularity | undefined {
  return Object.prototype.hasOwnProperty.call(springGranularityById, id)
    ? springGranularityById[id] : undefined;
}
