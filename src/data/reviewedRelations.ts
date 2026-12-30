import { thirdRelationEvidence, thirdReviewedTies } from './reviewedRelationsThird';
import { auditRelationEvidence, auditReviewedTies } from './reviewedRelationsAudit';
import { rootRelationEvidence, rootReviewedRelationTies } from './reviewedRelationsAuditRoot';
import { secondRelationEvidence, secondReviewedTies } from './reviewedRelationsSecond';
import { shijiEvidence as s, textualEvidence as t, type EvidenceRecord } from './evidence';
import { type Tie } from './units';
export const reviewedRelationEvidence: Record<string,EvidenceRecord> = {...secondRelationEvidence, ...thirdRelationEvidence, ...rootRelationEvidence, ...auditRelationEvidence};
function evidence(a:string,b:string,e:EvidenceRecord) { reviewedRelationEvidence[[a,b].sort().join('/')]=e; }
evidence('guanyu','zhang-fei',t('《三国志》卷36 张飞传','张飞传首段','张飞与关羽同事刘备，关羽年长，张飞以兄相事；不证明演义中的桃园结义。'));
evidence('guanyu','caocao',t('《三国志》卷36 关羽传','建安五年段','曹操俘关羽并授偏将军，关羽离去归刘备，曹操不许追赶。'));
evidence('guanyu','sunquan',t('《三国志》卷36 关羽传','建安二十四年段','孙权为子求娶关羽女而遭拒，后夺江陵；这是政治、军事及婚姻外交层面的关系。'));
evidence('guanyu','zhugeliang',t('《三国志》卷36 关羽传','刘备定益州后段','关羽致书诸葛亮询问马超，诸葛亮复信评价马超并安抚关羽。'));
evidence('qinshihuang','fu-su',s(87,'李斯列传','始皇三十七年巡游段','史记明确称扶苏为始皇长子。','長子扶蘇'));
evidence('qinshihuang','hu-hai',s(87,'李斯列传','始皇三十七年巡游段','史记明确称胡亥为始皇少子。','少子胡亥'));
evidence('qinshihuang','wang-jian',s(73,'白起王翦列传','王翦段','王翦事秦始皇并受命攻赵、燕、楚。','少而好兵，事秦始皇'));
evidence('qinshihuang','wang-ben',s(73,'白起王翦列传','王翦段','秦任王贲先后攻楚、魏。','秦使翦子王賁擊荊'));
evidence('wang-jian','wang-ben',s(73,'白起王翦列传','王翦段','原典明确称王贲为王翦之子。','翦子王賁'));
evidence('meng-tian','fu-su',s(87,'李斯列传','始皇三十七年巡游段','扶苏奉命监上郡兵，蒙恬为将。','上使監兵上郡，蒙恬為將'));
evidence('zhu-fu-yan','wudi',s(112,'平津侯主父列传','主父偃段','主父偃上书后被皇帝召见并授郎中，此后多次迁职。','拜主父偃、徐樂、嚴安為郎中'));

type CheckedTie = [...Tie, string, string];
function tie(a:string,b:string,forward:string,reverse:string,category:string,e:EvidenceRecord):CheckedTie {
  evidence(a,b,e);
  return [a,b,forward,reverse,category,e.title];
}
export const reviewedTies: CheckedTie[] = [
  ...secondReviewedTies,
  ...thirdReviewedTies,
  ...rootReviewedRelationTies,
  ...auditReviewedTies,
  tie('guanyu','liubei','早年随刘备，受任别部司马，后督荆州','任用关羽为将，委以荆州事务','君臣·上下级',t('《三国志》卷36 关羽传','关羽传首段及定益州后段','刘备任关羽为别部司马，后使其督荆州；亲密记载不等同于血缘或演义结义。')),
  tie('qinshihuang','lisi','采纳李斯兼并诸侯建议，授官','入秦献兼并之策，受秦王任用','君臣·上下级',s(87,'李斯列传','李斯入秦段','李斯向秦王献兼并之策，受任长史、客卿。','秦王乃拜斯為長史')),
  tie('liubang','xiaohe','立萧何为丞相，委其政务','辅助刘邦，收秦律令图书，任丞相','君臣·上下级',s(53,'萧相国世家','入咸阳与封汉王段','萧何整理秦律令图书；刘邦封汉王后任其丞相。','以何為丞相')),
  tie('xiaohe','hanxin','发现并追荐韩信，建议刘邦任用','受萧何追荐，获任大将军','政治联盟',s(92,'淮阴侯列传','韩信离汉与萧何追荐段','韩信离去，萧何亲追并向汉王推荐。','何聞信亡')),
  tie('liubang','zhangliang','采纳张良谋略，封为留侯','为刘邦谋划，获封留侯','君臣·上下级',s(55,'留侯世家','张良谋划及汉六年行封段','张良为刘邦出谋，不以独自领兵见长，后受封留侯。','常為畫策臣')),
  tie('hanxin','zhanger','共同领兵攻赵，后分工平定赵地','与韩信共同领兵攻赵','同僚',s(92,'淮阴侯列传','井陉攻赵段','史记记韩信、张耳一同领兵攻赵。','信與張耳以兵數萬')),
  tie('hanxin','li-zuoche','破赵后礼遇李左车，向其请教','韩信破赵后向其陈说战略建议','其他史事关联',s(92,'淮阴侯列传','破赵后广武君问答段','韩信向李左车咨询对燕、齐的方略，这是一时问策，不据此建立长期师徒关系。','於是信問廣武君曰')),
  tie('hanxin','kuai-tong','采纳蒯通继续进兵齐国之建议','向韩信进献继续攻齐的建议','其他史事关联',s(92,'淮阴侯列传','韩信进攻齐国段','韩信得知齐已被说服后原欲停止，蒯通进言后韩信改变决定。','蒯通說信曰')),
  tie('xiaohe','luhou','参与吕后对韩信的处置筹划','采纳萧何关于处置韩信的计策','政治联盟',s(53,'萧相国世家','汉十一年段','《史记》将吕后和萧何的协作记入韩信事件，并非从共同出场推断。','呂后用蕭何計')),
  tie('liubang','xiangbo','鸿门宴前与项伯结宾婚并请其斡旋','受刘邦礼遇，在鸿门宴前承担斡旋角色','政治联盟',s(55,'留侯世家','鸿门宴前段','张良引见项伯，刘邦与其约为姻亲；这是当时的政治承诺，不等于证实后续婚姻落实。','結賓婚')),
  tie('zhangliang','luhou','刘邦去世后曾受吕后礼遇','感念张良，劝其进食','其他史事关联',s(55,'留侯世家','留侯退居段','《留侯世家》记刘邦去世后吕后感念张良并劝其进食。','呂后德留侯')),
  tie('zhangliang','hanxin','劝刘邦准许韩信称齐王并受命授印','张良受刘邦之命授予齐王印','其他史事关联',s(55,'留侯世家','汉四年段','韩信欲称齐王，张良劝汉王，并受命授印。','漢王使良授齊王信印')),
];
