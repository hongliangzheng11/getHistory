import type { TopicFrame } from './topics/atlas';

// Locations mark reference areas, never exact ancient boundaries or routes.
export const zhouExpansionCoordinates: Record<string,[number,number]> = {
  '洛邑一带':[112.45,34.65], '周原一带':[107.65,34.45], '彘地传统定位':[111.75,36.57],
  '镐京一带':[108.8,34.2],
};
export const statesExpansionCoordinates: Record<string,[number,number]> = {
  '都江堰一带':[103.62,31.0], '郑国渠首一带':[108.6,34.61],
};
export const statesExpansionFrames: {phase:0|1|2; after:number; frame:TopicFrame}[] = [
  {phase:0,after:4,frame:{date:'前350年',title:'秦国都城与制度',note:'秦国政治重心变化，地名为现代遗址一带；不是古城范围。',spots:[['咸阳','ws-qin-relocate','西安以西、咸阳古都一带。']]}},
  {phase:0,after:5,frame:{date:'前354—前353年',title:'桂陵与齐魏格局',note:'传统地名定位存在不同说法，只示意地理关系。',spots:[['桂陵','ws-guiling','传统定位一带，具体遗址不作确定。']]}},
  {phase:0,after:5,frame:{date:'前342—前341年',title:'马陵与魏国转折',note:'古地名定位有争议，仅采用既有示意坐标。',spots:[['马陵','ws-maling','传统定位一带，非确认遗址。']]}},
  {phase:1,after:6,frame:{date:'前307年前后',title:'赵国制度改革',note:'赵都邯郸连接政令及治理，不绘制行动路线。',spots:[['邯郸','ws-zhao-hufu','今河北邯郸一带，赵国政治中心。']]}},
  {phase:1,after:9,frame:{date:'前284年',title:'齐国危局',note:'由列国冲突理解齐国政权面临的历史转折。',spots:[['临淄','ws-yan-qi-invasion','今山东淄博临淄一带，齐国都城。']]}},
  {phase:1,after:9,frame:{date:'前279年前后',title:'田单与齐国恢复',note:'即墨古城位置采用历史地名参考区域。',spots:[['即墨','ws-tian-dan-restores','今山东平度东南古即墨附近，地名参考区。']]}},
  {phase:1,after:10,frame:{date:'前278年',title:'楚国政治中心改变',note:'郢都旧址为近似点；不等同于历代所有称郢的都城。',spots:[['郢','ws-ying-falls','今湖北荆州纪南城一带。']]}},
  {phase:2,after:13,frame:{date:'战国后期',title:'水利与秦的经济基础',note:'水利建设的年代口径不完全一致，地图仅指示传统相关地区。',spots:[['都江堰一带','ws-dujiangyan','今四川都江堰地区，岷江冲积平原入口。'],['郑国渠首一带','ws-zhengguo','今陕西泾阳附近传统渠首地区。']]}},
];
export const zhouExpansionFrames: TopicFrame[] = [
  {date:'西周早期',title:'分封与东方治理',note:'以关中、鲁国和成周三处政治区域示意分封与东方治理。古城范围和封国疆界不能据点位推断。',spots:[['周原一带','zz-fengjian','今陕西扶风、岐山一带，周人重要活动区域。'],['鲁','zz-fengjian','今山东曲阜附近，鲁国都邑区域。'],['洛邑一带','zz-luoyi','今河南洛阳一带，成周营建的历史地理区域。']]},
  {date:'西周中期',title:'金文中的王朝制度',note:'周原是西周考古和青铜器发现的重要区域；地图展示研究所据地域，不声称文献事件确发生在此点。',spots:[['周原一带','zz-yu-ding','金文及西周考古遗存有助于理解王朝册命与官员关系。']]},
  {date:'前841—前828年',title:'共和时期的王室危机',note:'彘的地理位置为传统说法，地图连接王室危机和厉王出奔史料，不标示行动路线。',spots:[['镐京一带','zz-li-crisis','今陕西西安以西的西周王畿参考区域。'],['彘地传统定位','zz-republic','今山西霍州一带的传统定位。']]},
];
