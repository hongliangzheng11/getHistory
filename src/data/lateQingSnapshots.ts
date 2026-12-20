import type { RegimeSnapshot } from './divisionSnapshots';

// Different fronts of the same year, not territorial partitions.
export const lateQingSnapshots: RegimeSnapshot[] = [
  {year:'1842年',note:'沿海军事失败与南京议约相接。',lanes:[
    ['长江','英军攻入长江','吴淞、镇江等战事。','opium-war'],['南京','清英议约','8月29日签订南京条约。','opium-war']]},
  {year:'1858年',note:'清廷同时应对国内战争与沿海军事外交危机。',lanes:[
    ['长江流域','太平天国与清军','天京事变后军事对抗继续。','taiping-end'],['沿海与海河','英法联军','天津条约签订。','second-opium']]},
  {year:'1861年',note:'战争尚未结束，新政务机构与洋务事业已开始形成。',lanes:[
    ['北京','总理衙门成立','奕訢等处理对外事务。','self-strengthening'],['安庆','湘军攻取安庆','太平军失去重要战略据点。','taiping-end']]},
  {year:'1877年',note:'内地自强事业与西北军事行动使用不同资源和管理体系。',lanes:[
    ['新疆','清军收复南疆','阿古柏政权瓦解。','western-frontier'],['沿海','近代企业与海防','轮运、船政等持续建设。','self-strengthening']]},
  {year:'1885年',note:'福建、台湾和广西边境战场的结果共同影响议和。',lanes:[
    ['广西','镇南关战事','清军取得反击战果。','sino-french'],['天津','中法议和','6月签订中法新约。','sino-french']]},
  {year:'1895年',note:'军事失败、条约、台湾抵抗与国内改革呼声交织。',lanes:[
    ['威海卫','北洋舰队覆灭','2月战事结束。','jiawu'],['马关及台湾','条约与割台','4月签订，台湾随后发生抵抗。','shimonoseki'],['北京','士人倡议改革','议和引发上书、报刊等政治活动。','reform-1898']]},
  {year:'1900年',note:'各地应对义和团及外国军事行动的做法存在差异。',lanes:[
    ['京津','联军进攻','天津、北京先后失守。','boxer'],['东南','督抚与领事协调','东南互保涉及各地商民及秩序。','boxer']]},
  {year:'1905年',note:'新政向教育、政治制度等方面扩展，立宪考察开始。',lanes:[
    ['中央','批准停科举','从1906年起停止科举考试。','qing-new-policy'],['海外','出洋考察政治','派员研究各国政治制度。','constitutional']]},
  {year:'1911年',note:'保路抗争、武昌起义、立宪文件和南北议和在同一年发生。',lanes:[
    ['四川','保路运动','9月成都流血冲突扩大。','railway-protection'],['湖北','武昌起义','10月10日起事，各省陆续响应。','wuchang-xinhai'],['北京','立宪危机','11月公布十九条。','constitutional'],['上海','南北谈判','12月议和工作展开。','republic-start']]},
  {year:'1912年',note:'南京建政与北京退位、就职是先后发生的不同环节。',lanes:[
    ['南京','临时政府','1月宣布中华民国成立，3月公布临时约法。','republic-start'],['北京','帝制终结与总统交接','2月清帝退位，3月袁世凯就职。','republic-start']]},
];
