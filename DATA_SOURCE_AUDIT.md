# 数据来源与校读边界

## 0.8.0 春秋专题

分章叙述按人物与国家交叉组织。时间线按照前476年止的春秋分期处理，专题另收灭吴、范蠡离越、晋阳之围、三家受封、田和列侯及晋君失位六件后续。晋阳之战采用约年。东迁、齐桓公称霸等不易归入单年的背景也随事件一并叙述。

《史记》原文沿用应用内点校本。段落定位由 [passages.json](src/data/spring/passages.json) 中的卷次和原文短语确定，检查对应卷内命中唯一。段落是对读材料，有时记录另一种说法，例如赵武早年。引用的[十二诸侯年表](https://zh.wikisource.org/wiki/史記/卷014)与六国年表保留原表用字。年表的纪事可能与纪传或通行纪年不同，页面并列展示，未作静默改写。

编年对读依据[《春秋左氏传》](https://zh.wikisource.org/wiki/春秋左氏傳)鲁君纪年页。来源与短句见 [zuo.ts](src/data/spring/zuo.ts)。数据层留存对应年份的出处，跨年事件从第一年开始。阅读界面已移除参考链接列表。典故条目区分史传、语录、说理故事和后出的固定说法。国别档案中周指王室，列国都邑标注选取重点时期，行迹图仅表示叙事顺序。

编写参考《史记》[晋世家](https://zh.wikisource.org/wiki/史記/卷039)、[楚世家](https://zh.wikisource.org/wiki/史記/卷040)、[越王勾践世家](https://zh.wikisource.org/wiki/史記/卷041)、[田敬仲完世家](https://zh.wikisource.org/wiki/史記/卷046)、[孔子世家](https://zh.wikisource.org/wiki/史記/卷047)等，及条目标明的其他文献。抽核包括楚饥伐庸的进谏者、晋楚初盟、吴越笠泽交战、鲁作三军。自动检查侧重引用、链接、年月与数据一致性，未进行全量史学审校。

## 0.7.0专题扩展校读

既有11个非隋唐专题现有171篇重点事件补充、42位专题传主的三段生平（另有分批新增和扩写传记）、102条制度词条与155组地图阶段。补充文字由项目独立整理，参考来源与原典在条目中链接，既有百度百科等出处仍保留。传说不补精确年代，古籍叙述与后世文学分别说明。

地图以现代近似坐标定位古地名，采用Natural Earth公有领域海岸和部分河流数据。现代黄河下游没有用作古河道。各阶段可跨多年，地点提示与所关联事件的具体年份须合看。没有新增未经核定的古代国界。

隋唐图增加130处重点中文对应，没有抹去原图全部外文。660年原图安东与北庭的年代问题继续醒目标明，唐末图继续标为跨年概览。610年图中的雍州等大字属于传统地理标记，不作为实际郡级区划。

新图录的结构图标明学习示意。文物、古籍与近代图版通过博物馆和原典链接对读，未将示意图宣称为历史实拍，也未把馆藏图片擅自改标为项目原创。资料数量和专题深度仍有差异，自动检查只验证关联、界面与明确的年代规则，不能替代逐篇学术校勘。

## 当前正文底本

- 采用：维基文库《史记（维基文库点校本）》130卷电子文本。
- 来源：[维基文库《史记（维基文库点校本）》](https://zh.wikisource.org/zh-hans/史记)。各卷阅读页都链接至对应底本页面。
- 许可：维基文库编者的转录与标点依据页面说明以 CC BY-SA 4.0 许可发布；本 App 标注来源并保留相同方式共享说明。
- 页面说明：便利阅读添加的章节标题及“校勘记”不属于原文。阅读页保留标题结构，并注明校勘记的性质。
- 校读边界：采用公开点校本电子文本不等于本项目已与纸本逐字复核。自动扫描显示：130卷中有1个私用区字形（卷117），无Unicode替换字符；卷27有2个模板残留花括号，已在导入时移除。该扫描不替代逐字校勘，需进一步核对的字形保留来源链接。

## 用户提供的《01史记.txt》

扫描结果：GB18030可解码；识别130篇目录；3,138个私用区字形（398种）；42个花括号占位符；文件未提供可确认版本信息。篇目结构可用作对照，但不适合作为未经校勘的正文底本，因此当前 App 不直接展示该文件正文。

## 试读内容与校核边界

- 从点校本的单行换行恢复自然段，区分标题与正文。目前共有 5,945 个正文或标题块。卷十三至卷二十二另有十表数据，不能靠纯文本接口判断表格是否完整。
- [十表导入脚本](./scripts/fetch-wikisource-tables.mjs) 对照原站的 20 个子表检查列和条目数，合计 1,596 行。手机端按行重排，保留栏目标签，省略空栏和脚注。部分卷有自计与原站表行数量差异或排版残余，逐表说明以阅读页为准。示例底本见[卷十五](https://zh.wikisource.org/wiki/史記/卷015)和[卷二十二](https://zh.wikisource.org/wiki/史記/卷022)。
- 古文释义来自对照底本重新整理的 180 处选段，分布在 130 卷（含卷二十二、二十七的《索隐》评注节选）。卷四十八前三自然段附白话。卷八十一有八处连续选译。卷二十三至三十各增加两处正文选译。十表各有一则独立读表示范，示范不计入选译数。其余篇目仍需逐篇翻译，未用用户此前不认可的 EPUB 译文填充。古文保持原字，检索按字形对应匹配，异体字或多义字仍可能漏查。
- 繁简索引使用 [OpenCC 1.1.9 TSCharacters](https://github.com/BYVoid/OpenCC/blob/ver.1.1.9/data/dictionary/TSCharacters.txt) 的首个等长候选项并增补异体字。保留 [Apache 2.0 许可](./src/data/OpenCC-LICENSE.txt)。不对正文做全局字形替换。

## 时间线与人物

隋唐专题覆盖 581—907 年，分 12 节，收录 75 件事、293 位人物、251 条人物关系、20 个制度与历史用语、100 道复习题。唐亡与后梁建立由相邻专题共用事件。帝王在位年按传统纪年，隋末并立和唐中宗、睿宗复位分列。隋唐地图的十个年份共有 41 个地名标记，坐标取现代城市或遗址附近的近似位置，只表示局部地理关系。海岸、河流与艺术复原的边界说明见[图录来源](assets/suitang/SOURCES.md)。李唐家谱选列 30 人，皇后与妃嫔、父母与配偶、血缘与传位分开记录。帝王年表中的再度即位只在家谱中保留一个人物节点，李裕短暂被立的情况在昭宗条说明。事件间的对照用于比较，不能直接理解为因果推断。

东汉末人物据[《后汉书》卷六十四](https://zh.wikisource.org/wiki/後漢書/卷64)与[卷七十一](https://zh.wikisource.org/wiki/後漢書/卷71)核卢植、皇甫嵩与朱儁，按[灵帝纪](https://zh.wikisource.org/wiki/後漢書_(維基文庫點校本)/卷8)分辨广宗换将的次序。按[献帝纪](https://zh.wikisource.org/wiki/後漢書/卷9)区分关东起兵、迁都与献帝抵达长安。

人物与年代采用抽查。建隋部分据[《周书》卷八](https://zh.wikisource.org/wiki/周書/卷08)区分北周静帝受禅与宣帝去世的年份，按[《周书》卷九](https://zh.wikisource.org/wiki/周書/卷09)区分朱满月与杨丽华。中宗两次即位参照[《旧唐书》卷七](https://zh.wikisource.org/wiki/舊唐書/卷7)。其余引文索引见 `src/data/suitang/sources.ts`。程序检查能发现缺失的关联和出处编号，尚需逐条核对史料、现代转述与配图。

现收录 19 个时期、12 个专题、349 件事、1130 位人物，其中《史记》时期及其分期 157 件事，延伸阅读 192 件事。原始文献、百科、博物馆和地方史的来源按条目列出，现代事件不再使用古籍来源模板。

重点核对[卷七](https://zh.wikisource.org/wiki/史記/卷007)和[卷八](https://zh.wikisource.org/wiki/史記/卷008)的鸿门宴与秦汉之际纪年、[卷二十六](https://zh.wikisource.org/wiki/史記/卷026)的太初改历、[卷八十六](https://zh.wikisource.org/wiki/史記/卷086)的荆轲入秦。上古叙事与约数单独标注。汉元年以十月为岁首，个别节点保留原书月序。较晚的史事补充参考[三国志](https://zh.wikisource.org/wiki/三國志/卷01)、[晋书](https://zh.wikisource.org/wiki/晉書/卷003)、[中国国家博物馆](https://m.chnmuseum.cn/portals/0/web/zt/gudai/detail4.html)、地方志和百科条目。人物与事件的关系采用资料内的明确关联，尚未为全书每一个出现的姓名建立人物传记。

秦末与楚汉专题保留军帐插画，其余专题采用山川、城楼、舟船等矢量意境插画，均不作为史料。地名图说明相对方位，比例和山形均为示意，垓下地点取[安徽固镇资料](https://www.guzhen.gov.cn/zjgz/gzgk/gjjs/gxyz/)的口径并注明争议。程序校验覆盖链接、锚点和结构，历史叙述仍需逐条复核。

专题按问题组织分段，起讫取所收事件的时间。跨时期的交界事件可从多个专题进入，底层只保留一条记录。诸如《夏本纪》与《殷本纪》对同一转折的不同视角，仍按已有时间线保留，导读中提示并读。

补充条目按事件引用[《晋书》卷五](https://zh.wikisource.org/wiki/晉書/卷005)、中国国家博物馆的[三国两晋南北朝](https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail5.html)、[隋唐五代](https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail6.html)、[辽宋夏金元](https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail7.html)、[明清](https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail8.html)、[全国政协辛亥革命专题](https://www.cppcc.gov.cn/zxww/xinhai100/jlmg/index.shtml)等资料。完整链接与阅读提示在 `src/data/unitSources.ts` 内。概述经过重新撰写，参考页有的只覆盖其中的部分事实。

## 东汉末五篇校读

- 董卓入京篇分别核对[《后汉书》何进传](https://zh.wikisource.org/wiki/後漢書/卷69)与[董卓传](https://zh.wikisource.org/wiki/後漢書/卷72)，分开何进入宫、董卓接驾、关东起兵与王允诛董。
- [《后汉书》献帝纪](https://zh.wikisource.org/wiki/後漢書/卷9)八月记迁许，[《三国志》武帝纪](https://zh.wikisource.org/wiki/三國志/卷01)九月记车驾出轘辕。节点采用建安元年秋，正文保留两种说法。许下屯田只标年，编排顺序不表示两件事在当年的先后。屯田政策另核[任峻传及裴注](https://zh.wikisource.org/wiki/三國志/卷16)。
- 官渡篇对照[袁绍传](https://zh.wikisource.org/wiki/三國志/卷06)与[张郃传](https://zh.wikisource.org/wiki/三國志/卷17)关于军溃与张郃投曹先后的不同叙述，并以[荀彧、荀攸传](https://zh.wikisource.org/wiki/三國志/卷10)区别两人的职责。
- 赤壁篇将[周瑜、鲁肃传](https://zh.wikisource.org/wiki/三國志/卷54)的联军决策、[黄盖传](https://zh.wikisource.org/wiki/三國志/卷55)的火攻与后世叙事分开。草船借箭用[《三国演义》第四十六回](https://zh.wikisource.org/wiki/三國演義/第046回)说明读者熟悉的情节，另述[吴主传裴注](https://zh.wikisource.org/wiki/三國志/卷47)保存的濡须异说。
- 高平陵之变的结尾补明曹魏掌权者和国号变化的先后，受禅日期参见[《晋书》武帝纪](https://zh.wikisource.org/wiki/晉書/卷003)和[司马炎的纪年换算](https://zh.wikipedia.org/wiki/司馬炎)。
- 各篇原始链接随正文保存在 `src/data/lateHan*.ts`。离线库保留文章出处、事件及人物的资料关联，读者界面不显示参考列表。

## 徐州、江东、河北与荆州的补编

- 徐州与江东两篇参考[《三国志》卷07](https://zh.wikisource.org/wiki/三國志/卷07)、[卷32](https://zh.wikisource.org/wiki/三國志/卷32)、[卷46](https://zh.wikisource.org/wiki/三國志/卷46)、[卷52](https://zh.wikisource.org/wiki/三國志/卷52)及[《资治通鉴考异》卷03](https://zh.wikisource.org/wiki/資治通鑑考異/卷03)。孙策渡江采用195年编年，正文注明其他记法。下邳陷落列在建安三年十二月（公历199年初）。
- 河北篇对比[《三国志》袁绍传](https://zh.wikisource.org/wiki/三國志/卷06)、[《后汉书》袁绍传](https://zh.wikisource.org/wiki/後漢書/卷74上)对继承安排的叙述。郭嘉遗计采用小说章节作辨析定位。荆州继承参考[《三国志》刘表传](https://zh.wikisource.org/wiki/三國志/卷06)、[诸葛亮传](https://zh.wikisource.org/wiki/三國志/卷35)与[鲁肃传](https://zh.wikisource.org/wiki/三國志/卷54)。
- 刘备入蜀、湘水划界与荆州易手以[《三国志》卷31](https://zh.wikisource.org/wiki/三國志/卷31)、[卷32](https://zh.wikisource.org/wiki/三國志/卷32)、[卷36](https://zh.wikisource.org/wiki/三國志/卷36)、[卷47](https://zh.wikisource.org/wiki/三國志/卷47)、[卷54](https://zh.wikisource.org/wiki/三國志/卷54)等相关纪传及裴注核对。史书记载和小说的落凤坡、单刀赴会、水淹七军写法分别说明。关羽遇害在建安二十四年十二月，公历220年初。
- 地名图分六期，选江陵后可比较209、215与219年语境。下邳采用[江苏检察网下邳故城资料](https://www.jsjc.gov.cn/zl/6736/202406/t20240611_189265.shtml)、邺城采用[河北省文物考古研究院遗址资料](https://www.hbswwkg.com/2021-04/16/content_8466360.html)、江陵与襄樊参考[湖北文旅厅荆楚名都资料](https://wlt.hubei.gov.cn/bmdt/ztzl/zshb/201912/t20191226_1799529.shtml)与[河南博物院襄阳资料](https://www.chnmus.net/ch/information/media/details.html?id=510165595310132831)。各点只作现代地名及遗址附近近似定位。

## 三国中后期补编

- 汉中、魏蜀吴建国及夷陵篇以[《三国志》武帝纪](https://zh.wikisource.org/wiki/三國志/卷01)、[文帝纪](https://zh.wikisource.org/wiki/三國志/卷02)、[先主传](https://zh.wikisource.org/wiki/三國志/卷32)、[法正传](https://zh.wikisource.org/wiki/三國志/卷37)、[陈群传](https://zh.wikisource.org/wiki/三國志/卷22)、[陆逊传](https://zh.wikisource.org/wiki/三國志/卷58)等纪传核查。七步诗采用[《世说新语》文学篇](https://zh.wikisource.org/wiki/世說新語/文學)辨析传说。各类军事叙事未把小说单挑等细部写成确证。
- 白帝托孤、北伐和蜀汉后期执政参考[《三国志》诸葛亮传](https://zh.wikisource.org/wiki/三國志/卷35)、[李严与魏延传](https://zh.wikisource.org/wiki/三國志/卷40)、[蒋琬、费祎、姜维传](https://zh.wikisource.org/wiki/三國志/卷44)等。费祎遇刺在蜀传写郭循，魏纪写郭脩。马谡、魏延结局按各传叙述区分。
- 魏廷变化和灭蜀参考[《三国志》三少帝纪](https://zh.wikisource.org/wiki/三國志/卷04)、[曹爽传](https://zh.wikisource.org/wiki/三國志/卷09)、[王凌等传](https://zh.wikisource.org/wiki/三國志/卷28)、[《晋书》宣帝纪](https://zh.wikisource.org/wiki/晉書/卷001)及[景帝、文帝纪](https://zh.wikisource.org/wiki/晉書/卷002)等。三次淮南动荡分列，曹髦与曹奂的更替另立事件。泰始元年按传统纪年列265年，并注明公历266年初。
- 西陵与灭吴分别查[《三国志》陆抗传](https://zh.wikisource.org/wiki/三國志/卷58)、[《晋书》武帝纪](https://zh.wikisource.org/wiki/晉書/卷003)、[羊祜、杜预传](https://zh.wikisource.org/wiki/晉書/卷034)、[王濬传](https://zh.wikisource.org/wiki/晉書/卷042)。区分王濬、王浑所率军队，灭吴事件含279年开始出兵和280年归一。
- 白帝城及永安采用[重庆市文旅委遗址说明](https://whlyw.cq.gov.cn/zjwl/yzq/cqwlzy/zqwwzy/202405/t20240507_13182414.html)、古绵竹定位参考[德阳市博物馆地名研究](https://deyangmuseum.cn/hdzx/427.html)。其余地名取现代附近区域的近似坐标，图中不复原战线、道路或边疆。

## 两晋与南北朝补编

- 西晋及十六国前期以[《晋书》惠帝纪](https://zh.wikisource.org/wiki/晉書/卷004)、[怀帝愍帝纪](https://zh.wikisource.org/wiki/晉書/卷005)、[八王传](https://zh.wikisource.org/wiki/晉書/卷059)、[刘元海载记](https://zh.wikisource.org/wiki/晉書/卷101)与[刘曜载记](https://zh.wikisource.org/wiki/晉書/卷103)等核查。刘渊的汉和刘曜改称赵的先后、石勒另建赵的年份分别注明。前秦的苻健、苻坚与汉末刘琮、汉赵刘聪使用不同人物 ID。
- 东晋、前秦及淝水战事参考[《晋书》元帝纪](https://zh.wikisource.org/wiki/晉書/卷006)、[谢安等传](https://zh.wikisource.org/wiki/晉書/卷079)、[刘牢之传](https://zh.wikisource.org/wiki/晉書/卷084)、[苻坚载记](https://zh.wikisource.org/wiki/晉書/卷113)及[后续载记](https://zh.wikisource.org/wiki/晉書/卷114)。兵员总数与前线实到人马分别理解；草木皆兵和风声鹤唳作为史书叙事与后来典故。
- 南北朝国号与继承核查[《宋书》武帝纪](https://zh.wikisource.org/wiki/宋書/卷1)、[魏书太祖纪](https://zh.wikisource.org/wiki/魏書/卷2)、[世祖纪下](https://zh.wikisource.org/wiki/魏書/卷4下)、[高祖纪下](https://zh.wikisource.org/wiki/魏書/卷7下)、[肃宗纪](https://zh.wikisource.org/wiki/魏書/卷9)及[北齐书神武纪](https://zh.wikisource.org/wiki/北齊書/卷1)、[周书文帝纪](https://zh.wikisource.org/wiki/周書/卷01)、[武帝纪下](https://zh.wikisource.org/wiki/周書/卷06)。六镇动荡与迁都之间的时间间隔、534—535年东西魏分立、550与557年齐周建立分别列明。
- 侯景之乱和南朝更替参考[《梁书》侯景传](https://zh.wikisource.org/wiki/梁書/卷56)、[陈书高祖纪](https://zh.wikisource.org/wiki/陳書/卷1)、[资治通鉴卷167](https://zh.wikisource.org/wiki/資治通鑑/卷167)。隋代建国与统一的经过参考[隋书高祖纪](https://zh.wikisource.org/wiki/隋書/卷1)、[高祖纪下](https://zh.wikisource.org/wiki/隋書/卷2)等；统一后地方治理继续的事实与灭陈节点分开叙述。
- 怀朔镇图上定位参考[固阳县人民政府怀朔古城资料](https://www.guyang.gov.cn/mlgy/qyly/y/202508/t20250807_90046.html)。武川等古地名按现代附近区域近似定位。9个政权快照用于同时期主要政治中心的比较，未作为精确疆域图。原文篇卷链接保存在各长文及人物条目。

- 并立政权年表参考[香港教育局《三国两晋南北朝史》教材套](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/pshe/references-and-resources/chinese-history/three_kingdoms/11%20Tsing%20Shan%20Monastery.pdf#page=30)和[中国历代纪年表附录](https://dict.revised.moe.edu.tw/appendix.jsp?ID=21&la=1&powerMode=0&ver=4)。成汉以304年李雄称王为政权起点，306年为称帝年；西魏与北周交替采用公历557年口径。

## 五代与宋辽夏金补编

- 五代政权更替参考[《新五代史》庄宗纪](https://zh.wikisource.org/wiki/新五代史/卷04)、[晋本纪](https://zh.wikisource.org/wiki/新五代史/卷08)、[周本纪](https://zh.wikisource.org/wiki/新五代史/卷12)等本纪及世家。契丹源流、开国、后晋战争参考[《辽史》卷1](https://zh.wikisource.org/wiki/遼史/卷1)、[卷3](https://zh.wikisource.org/wiki/遼史/卷3)、[卷4](https://zh.wikisource.org/wiki/遼史/卷4)。明确区分907年契丹首领地位、916年称帝建元和之后国号变化。十国各自起止年参考[中国历代纪年表](https://dict.revised.moe.edu.tw/appendix.jsp?ID=1&la=0&ver=5)，部分政权以受封王爵年份起算，在时间线上另有说明。
- 北宋建国、统一、宋辽和议及改革参考[《宋史》太祖纪](https://zh.wikisource.org/wiki/宋史/卷001)、[太宗纪](https://zh.wikisource.org/wiki/宋史/卷003)、[范仲淹传](https://zh.wikisource.org/wiki/宋史/卷314)、[王安石传](https://zh.wikisource.org/wiki/宋史/卷327)及[中国社会科学网宋辽夏金史研究](https://cssn.cn/lsx/lsx_zgs/202210/t20221024_5552450.shtml)。澶渊、庆历宋夏和议、绍兴与隆兴和议的财物和名分条件分开说明。
- 金建国与灭辽参考[《金史》太祖纪](https://zh.wikisource.org/wiki/金史/卷2)、[太宗纪](https://zh.wikisource.org/wiki/金史/卷3)与《辽史》天祚纪。南宋初、岳飞案和宋金对峙结合《宋史》高宗纪、[岳飞传](https://zh.wikisource.org/wiki/宋史/卷365)、[虞允文传](https://zh.wikisource.org/wiki/宋史/卷383)等。首次围城撤军、第二次城陷、靖康十二月等年份口径区分；岳飞遇害按绍兴十一年十二月、公历1142年初书写。
- 蒙古灭夏金、忽必烈建元与元灭宋以[《元史》太祖纪](https://zh.wikisource.org/wiki/元史/卷001)、[太宗纪](https://zh.wikisource.org/wiki/元史/卷002)、[世祖纪](https://zh.wikisource.org/wiki/元史/卷004)、[伯颜传](https://zh.wikisource.org/wiki/元史/卷127)、[《宋史》二王本纪](https://zh.wikisource.org/wiki/宋史/卷047)以及[中国国家博物馆辽宋夏金元陈列](https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail7.html)等为依据。定大元国号、临安出降、崖山败亡分别记1271、1276、1279年。回回炮、军队规模、蒙哥死因、战役传说等按现有史料的局限叙述。
- 20篇精读文章、87位新增或扩写传主各有篇卷出处。15组同年政权分布与17期地图使用主要政治中心及现代近似地理定位，未推断完整疆域。部分新增古地名的现代定位仍需结合历史地理研究继续细化。

## 元明与清前期补编

- 元明易代以[《元史》郭守敬传](https://zh.wikisource.org/wiki/元史/卷164)、[《新元史》卷225](https://zh.wikisource.org/wiki/新元史/卷225)、[《明史》太祖纪一](https://zh.wikisource.org/wiki/明史/卷1)、[太祖纪二](https://zh.wikisource.org/wiki/明史/卷2)、徐达常遇春传等为线索。红巾各部的政治组织、鄱阳湖及北伐分开；明建国和元廷北撤也分开记录。
- 洪武、靖难依[《明史》卷308胡惟庸传](https://zh.wikisource.org/wiki/明史/卷308)、[成祖纪](https://zh.wikisource.org/wiki/明史/卷5)、[卷141齐泰黄子澄方孝孺传](https://zh.wikisource.org/wiki/明史/卷141)等核定。建文帝下落及方孝孺案的流传说法作异文提示。郑和航行与迁都分别参考《明史》郑和传、船队随行见闻及漕运资料。土木堡战事、英宗回归及夺门复位分别记1449、1450、1457。
- 嘉靖抗倭与万历改革参考[《明史》卷212俞大猷戚继光等传](https://zh.wikisource.org/wiki/明史/卷212)、[卷213张居正传](https://zh.wikisource.org/wiki/明史/卷213)等；海禁、军事防卫、月港通商与赋役制度分段说明。辽东以[卷259杨镐熊廷弼袁崇焕等传](https://zh.wikisource.org/wiki/明史/卷259)及[《清史稿》太祖纪](https://zh.wikisource.org/wiki/清史稿/卷1)等核对。明代杨镐保留独立编号，与隋代秦王杨浩区别。
- 明清易代参考[《明史》庄烈帝纪](https://zh.wikisource.org/wiki/明史/卷24)、[《清史稿》吴三桂耿精忠尚之信等传](https://zh.wikisource.org/wiki/清史稿/卷474)、[《南明史稿》卷3](https://zh.wikisource.org/wiki/南明史稿/卷003)等文献。正史及后来的史稿均有作者政治立场和材料范围，应与具体行政、军事时间对照。1636年改国号，1644年北京易手，1662年永历政权结束，1681年三藩主要战争结束，1683年澎湖战事与郑氏归降、1684年设台湾府分别记载。
- 清朝海疆、边疆与财政改革参考[《清史稿》卷224](https://zh.wikisource.org/wiki/清史稿/卷224)、[康熙实录卷110](https://zh.wikisource.org/wiki/清實錄/聖祖仁皇帝實錄/卷之一百十)、[《清史稿》卷295年羹尧传](https://zh.wikisource.org/wiki/清史稿/卷295)、[故宫博物院滋生人丁条目](https://www.dpm.org.cn/lemmas/241567.html)、[人大清史所税制研究](https://iqh.ruc.edu.cn/kxyj/kydt/c5529c15e38f4d01a83a3ec4b6c5739b.htm)。1793年使团根据[故宫博物院马戛尔尼条目](https://www.dpm.org.cn/lemmas/245204.html)及馆刊论文核对热河会见和返程线路，外交礼仪的不同叙述另作提示。
- 地名定位参考[辽宁文旅萨尔浒遗址](https://whly.ln.gov.cn/whly/wlzt/lnww/zdwwbhdw/69858A11AF304AD3B2FAFDF2A3295DE8/index.shtml)、[济宁市志南旺分水枢纽](https://shandong-chorography.org/database/b8/section/19/article/1361/)及[赫图阿拉古城地理资料](https://www.dili360.com/ch/article/p5350c3d934c5a17.htm)等。郑和航行图沿用项目保存的 Natural Earth 1:50m 公有领域海岸线原始数据，向西南扩展至印度洋；古里、满剌加、忽鲁谟斯等依现代港口附近区域定位。22期地图和13组政权对照以现代近似位置与主要政治中心作参照，未绘制历史精确疆界。部分古战场位置与史料异文仍待深入核查。

## 学习记录

本地记录使用 v2 键。初次读取会保留 v1 的收藏、阅读设置与最近浏览，旧的自动已读归入曾浏览，保留原键。阅读位置与手动完成分开。复习题 181 道，每轮最多 3 道，间隔采用 1、3、7、14、30 天。秦末与楚汉的 15 道题可回到对应原文，另有 166 道题可回到相关事件。

## 0.6.0 疆域图与藩镇

新增 7 幅外部地图，原图与应用自制的势力示意分开呈现。图源、作者、许可与个别地图的年代问题见[来源和校读说明](assets/suitang/atlas/SOURCES.md)。`src/data/suitang/territories.ts` 管理读图位置与图注，`commands.ts` 管理 7 个观察区域在 6 个年份的状态。灰色表示未作判断。图层与解说以静态资源随客户端发布，SQLite 继续提供篇章、事件与人物检索。

## 晚清变局首轮补编

- 对外战争与条约：以[南京条约](https://zh.wikisource.org/wiki/南京條約)、[虎门条约](https://zh.wikisource.org/wiki/虎門條約)、[中英天津条约](https://zh.wikisource.org/wiki/中英天津條約)、[瑷珲条约](https://zh.wikisource.org/zh-hans/瑷珲条约)、[中英北京条约](https://zh.wikisource.org/wiki/中英北京條約)、[马关条约](https://zh.wikisource.org/zh-hant/中日马关条约)及[辛丑条约](https://zh.wikisource.org/wiki/辛丑條約)分别查核条款和时间。虎门销烟在1839年，第一次战争自1840年开始。瑷珲条约的签订、清廷当时不批准和1860年确认应区分。黄海海战、威海卫战事、马关议约和还辽分别详写。
- 人物与内部战事参考[清史稿卷369](https://zh.wikisource.org/wiki/清史稿/卷369)、[卷370](https://zh.wikisource.org/wiki/清史稿/卷370)、[卷475](https://zh.wikisource.org/wiki/清史稿/卷475)、[卷412](https://zh.wikisource.org/wiki/清史稿/卷412)、[卷413](https://zh.wikisource.org/wiki/清史稿/卷413)、[卷446](https://zh.wikisource.org/wiki/清史稿/卷446)、[卷454](https://zh.wikisource.org/wiki/清史稿/卷454)、[卷460](https://zh.wikisource.org/wiki/清史稿/卷460)、[卷462](https://zh.wikisource.org/wiki/清史稿/卷462)、[卷463](https://zh.wikisource.org/wiki/清史稿/卷463)等。《清史稿》按未定稿的历史文献使用，其编纂时代和对太平天国、辛亥革命等的立场须与其他记录互证。
- 清末制度与革命从[故宫戊戌变法相关记录](https://www.dpm.org.cn/court/event/157160.html)、[中国社会科学网清末新政研究](https://www.cssn.cn/lsx/lsx_zgs/202303/t20230314_5607540.shtml)、[国家博物馆四川保路文物说明](https://www.chnmuseum.cn/portals/0/web/zt/fuxing/picture_atc_21.html)、[政协辛亥革命资料](https://www.cppcc.gov.cn/zxww/xinhai100/jlmg/index.shtml)、[退位诏书](https://zh.wikisource.org/wiki/清帝退位詔書)及[临时约法](https://zh.wikisource.org/wiki/中華民國臨時約法)查核。武昌起事首枪叙述存在差异，南京建政、退位、总统交接、约法日期分列。
- 20期地图标示战场、通商及行政地点，以现代坐标近似定位；10个同年时局对照为不同地区或政策的同期事件，并不表示各栏都是独立政权。图录沿用既有意境插画和复兴之路史料入口。本批未制作新的历史实物照片或精确历史疆界。

## 民国与近代转型首轮补编

民初议会与护国运动参考[民国国会史料综述](https://www.gsrdw.gov.cn/html/2025/lnyj_0218/24683.html)、[上海档案史辛亥展览](https://www.shda.gov.cn/ggfw/wszl/web_xhzsh/fyzq.html)、[蔡锷资料](https://www.mod.gov.cn/2018gfbztlbmb/2018-04/21/content_4810077.htm)。新文化、五四、早期政党及合作参考[国家博物馆《新青年》](https://www.chnmuseum.cn/zp/zpml/gmww/202112/t20211208_252809.shtml)、[北大与五四运动](https://news.pku.edu.cn/info/1781/20191.htm)、[一大南湖资料](https://m.ccdi.gov.cn/content/d2/14/10650.html)、[第一次国共合作](https://www.mem.gov.cn/xw/ztzl/2021/dsxxjy/xxfd/202103/t20210329_382243.shtml)、[黄埔军校史](https://www.minge.gov.cn/n1/2024/0613/c415698-40255955.html)。纪念日和实际会议开幕日期分列。

抗战部分参考[国博九一八事变展](https://www.chnmuseum.cn/zx/gbxw/202509/t20250918_272757.shtml)、[西安事变张学良手令](https://www.chnmuseum.cn/zp/zpml/gmww/202112/t20211207_252694.shtml)、[档案里的中国抗战](https://www.saac.gov.cn/zt/2014-09/03/content_65303.htm)、[南京大屠杀档案选萃](https://www.saac.gov.cn/daj/njdts/zt_njdtx.shtml)、[清华校史馆西南联大](https://xsg.tsinghua.edu.cn/info/1003/3035.htm)。战争阶段、南京受害群体与当时统计材料、内迁线路、两次国共合作分别说明。

战后部分参考[日本正式投降书](https://www.archives.gov/milestone-documents/surrender-of-japan)、[重庆谈判](https://www.cqzx.gov.cn/web/article/1437105720511012864/web/content_1437105720511012864.html)、[三大战役](https://www.safe.gov.cn/shanghai/2021/0812/1582.html)、[全国政协1949年大事记](https://www.cppcc.gov.cn/zxww/2017/12/25/ARTI1514166497981494.shtml)。主日期与后续影响各有上下限；8月15日、9月2日、9月9日分别标注。首轮补编核对主线时间事实、人物与地点关联；并非全量文献校勘。

江桥点以[现泰来县江桥蒙古族镇](https://zh.wikipedia.org/wiki/江桥蒙古族镇)中心附近作现代参照，表示嫩江桥一带战区，不标定具体战壕。保安按今陕西志丹县城定位。


## 战国与秦汉事件补编

- 战国22篇、西汉与东汉18篇，参照《史记》的本纪、世家、列传与六国年表，并补入《汉书》《后汉书》《盐铁论》的对应篇卷。各篇保存独立出处清单，相关原文卷 ID 显式绑定。
- 三家分晋区分晋阳之围、周王册命和晋国退出。苏秦事迹参照[中国社会科学网的传世与出土文献讨论](https://www.cssn.cn/dfpd/djbd/202506/t20250619_5880548.shtml)与[湖北师范大学相关研究](https://chl.hbnu.edu.cn/2023/1016/c448a151480/page.htm)。商鞅变法参考[上海博物馆藏商鞅方升](https://www.shanghaimuseum.net/resource/museum_files/show_files/20180903105852824/index.html)；桂陵、马陵位置注明异说，即墨按[平度即墨故城遗址](https://www.qingdao.gov.cn/lslm/zt/whyc/wwzl/202111/t20211126_3877114.shtml)近似定位。
- 两汉新增制度与政局篇卷含[《汉书》食货志](https://zh.wikisource.org/wiki/漢書/卷024下)、[霍光金日磾传](https://zh.wikisource.org/wiki/漢書/卷068)、[《盐铁论》](https://zh.wikisource.org/zh-hant/鹽鐵論)、[《汉书》郑吉传卷](https://zh.wikisource.org/wiki/漢書/卷070)、[《后汉书》党锢列传](https://zh.wikisource.org/wiki/後漢書/卷67)。造纸技术区分早期西汉纸张考古与105年改进，参考[中国国家博物馆科技主题展](https://www.chnmuseum.cn/portals/0/web/zt/202012kxyjs/)。
- 78位新增传主分别对应史籍篇卷及明确事件节点。东汉张俭与民国张謇使用不同条目 ID。未确定的古战场坐标和传记纪年按 近似历史时段 标示并解释。


## 秦末楚汉事件补编

- 以《史记》[项羽本纪](https://zh.wikisource.org/wiki/史記/卷007)、[高祖本纪](https://zh.wikisource.org/wiki/史記/卷008)、[秦楚之际月表](https://ctext.org/shiji/qin-chu-zhi-ji-yue-biao/zhs)、[陈涉世家](https://zh.wikisource.org/wiki/史記/卷048)、[淮阴侯列传](https://zh.wikisource.org/wiki/史記/卷092)、[田儋列传](https://zh.wikisource.org/wiki/史記/卷094)、[郦生陆贾列传](https://zh.wikisource.org/wiki/史記/卷097)等为主，按事件对应卷号绑定本地篇目。前209年大泽乡误期处罚参照[复旦大学出土文献中心](https://www.fdgwz.org.cn/Web/Show/2435)及[秦简研究论文](https://law.synu.edu.cn/_upload/article/files/30/09/5520b9cd4cbc895f2155753dd148/fb990e96-ca3b-4707-9eb8-a41a2aecb623.pdf#page=3)说明争议。
- 地名示意采用古称及今地近似位置。宋义停军安阳参考[《文汇报》古地理讨论](https://wenhui.whb.cn/third/jinri/201906/17/270913.html)标示巨野一带的一个推定，兼注其他说法；陈仓还定三秦参考[宝鸡市政府历史兵事](https://www.baoji.gov.cn/col26/col95/201506/t20150629_10328.html)；垓下按固镇一带作示意，保留灵璧等定位争议。
- 十八王分封逐王列出初封安排，战后变化按不同事件说明。郦食其被杀、韩信受封、齐楚潍水之战按先后及相关史传分别处理；汉元年与汉五年保留原书纪年说明。


## 隋唐早期事件补编

- 开皇律、户籍义仓、废立与继位主要依据《隋书》[食货志](https://zh.wikisource.org/wiki/隋書/卷24)、[刑法志](https://zh.wikisource.org/wiki/隋書/卷25)、[诸王传](https://zh.wikisource.org/wiki/隋書/卷45)等；运河建设参照[隋唐大运河各段开凿纪年](https://www.nationalreading.gov.cn/tshzx/202405/t20240517_848523.html)与[通济渠郑州段遗址](https://wwj.zhengzhou.gov.cn/country/3176770.jhtml)。
- 大业征辽以[隋书炀帝纪](https://zh.wikisource.org/wiki/隋書/卷04)、[高句丽传](https://zh.wikisource.org/wiki/隋書/卷81)为主，补充乙支文德传记；唐初统一与储位交接参考[旧唐书卷55](https://zh.wikisource.org/wiki/舊唐書/卷55)及[资治通鉴卷191](https://zh.wikisource.org/wiki/資治通鑑/卷191)。武德开元通宝核对[中国国家博物馆藏品](https://www.chnmuseum.cn/zp/zpml/hb/202208/t20220810_256911.shtml)。
- 贞观时期的行政与对外关系据[旧唐书太宗下](https://zh.wikisource.org/wiki/舊唐書/卷3)、《贞观政要》及相应列传；玄奘游学与译经依据[大唐慈恩寺三藏法师传](https://zh.wikisource.org/wiki/大唐大慈恩寺三藏法師傳/卷01)及《大唐西域记》。
- 早期25期地名图按现代城市、古城遗址和历史区域近似定位。运河具体水道、萨水古战场及和亲路线的分歧在相应说明中标注。10个同年时局对照区分隋末诸政治中心、唐统一过程和贞观时期对外关系。

## 高宗至天宝（649—754年）

- 高宗初政、废后、帝后尊号、武周、神龙及唐隆先天政变，依《旧唐书》[卷4](https://zh.wikisource.org/wiki/舊唐書/卷4)、[卷5](https://zh.wikisource.org/wiki/舊唐書/卷5)、[卷6](https://zh.wikisource.org/wiki/舊唐書/卷6)、[卷7](https://zh.wikisource.org/wiki/舊唐書/卷7)、[卷8](https://zh.wikisource.org/wiki/舊唐書/卷8)、[卷91](https://zh.wikisource.org/wiki/舊唐書/卷91)。中宗死因、后妃和李弘死因等争议保留史载与可确定事实的区别。
- 永徽律的颁行、律疏编订与条文数量参考[西安地方志](https://xadfz.xa.gov.cn/xadq/yxxa/2064527733514407937.html)、[山东法院](https://www.sdcourt.gov.cn/wfwcqfy/443527/443493/6519925/index.html)。高句丽、百济与新罗参照[《旧唐书》卷199上](https://zh.wikisource.org/wiki/舊唐書/卷199上)。安西四镇中碎叶与焉耆的交替参考[北大学术期刊网论文](https://ccj.pku.edu.cn/article/info?aid=271014983)。黔州治所依据[重庆地方沿革](https://www.qianjiang.gov.cn/zjqj/lsyg/)近似标示。
- 括户与漕运对应《旧唐书》[卷48](https://zh.wikisource.org/wiki/舊唐書/卷48)、[卷105](https://zh.wikisource.org/wiki/舊唐書/卷105)、[卷98](https://zh.wikisource.org/wiki/舊唐書/卷98)。李杜交游参考[泰安地方文化资料](https://slj.taian.gov.cn/art/2026/8/20/art_253603_10302503.html)，鉴真参考[《唐大和上东征传》](https://zh.wikisource.org/wiki/唐大和上東征傳)、[外交部历史资料](https://www.mfa.gov.cn/ziliao_674904/historytoday_674971/200301/t20030123_9284495.shtml)。鉴真航行按753—754年记述，并区分传统岁末与公历跨年。

## 安史之乱与战后军镇财赋（755—794年）

- 潼关、马嵬、灵武及两京收复以《旧唐书》[卷9](https://zh.wikisource.org/wiki/舊唐書/卷9)、[卷10](https://zh.wikisource.org/wiki/舊唐書/卷10)、[卷11](https://zh.wikisource.org/wiki/舊唐書/卷11)、[卷104](https://zh.wikisource.org/wiki/舊唐書/卷104)、[卷109](https://zh.wikisource.org/wiki/舊唐書/卷109)、[卷110](https://zh.wikisource.org/wiki/舊唐書/卷110)及[卷200上](https://zh.wikisource.org/wiki/舊唐書/卷200上)核对。封常清、高仙芝被杀标为天宝十四载十二月，避免将唐历岁末直接等同公历年底。河北和睢阳抵抗参照[《新唐书》卷192](https://zh.wikisource.org/wiki/新唐書/卷192)，两京失守及燕政权更替按原有13节点保留。
- 灵武近似位置参照[灵州治城变迁研究](https://www.nopss.gov.cn/NMediaFile/2013/0402/MAIN201304021557000480494521470.pdf#page=5)。邺城会战涉及唐相州安阳城，与早期临漳邺城遗址区别定位，依据[安阳市政协地方史资料](https://ay.hnzx.gov.cn/2022/07/15/4286285.html)。彭原郡按宁州、今甘肃宁县一带标示。各军事点位均为地理参照。
- 河北降将任命与后续承袭问题参照《旧唐书》[卷11](https://zh.wikisource.org/wiki/舊唐書/卷11)、[卷124](https://zh.wikisource.org/wiki/舊唐書/卷124)、[卷141](https://zh.wikisource.org/wiki/舊唐書/卷141)、[卷142](https://zh.wikisource.org/wiki/舊唐書/卷142)。吐蕃入长安、郭子仪收拢军队及李承宏处境参照[《资治通鉴》卷223](https://zh.wikisource.org/wiki/資治通鑑/卷223)、[《旧唐书》卷86](https://zh.wikisource.org/wiki/舊唐書/卷86)。
- 盐政、漕运、两税法以《旧唐书》[卷123](https://zh.wikisource.org/wiki/舊唐書/卷123)、[卷118](https://zh.wikisource.org/wiki/舊唐書/卷118)及《资治通鉴》卷223等为依据。奉天之难区分783年出奔奉天、784年赴梁州及归京，参见《旧唐书》[卷121](https://zh.wikisource.org/wiki/舊唐書/卷121)、[卷139](https://zh.wikisource.org/wiki/舊唐書/卷139)和[卷200下](https://zh.wikisource.org/wiki/舊唐書/卷200下)。
- 南诏及唐蕃关系参考[《旧唐书》卷197](https://zh.wikisource.org/wiki/舊唐書/卷197)、[《新唐书》卷222上](https://zh.wikisource.org/wiki/新唐書/卷222上)及[《蛮书》介绍和袁滋摩崖题记](https://www.nationalreading.gov.cn/tshzx/202404/t20240417_843326.html)。袁滋本传所记年份与794年碑刻有出入，按贞元十年题记和南诏传相关记载校正。

## 隋唐最后三阶段（805—907年）

18篇旧提纲均完成独立深化，907年唐亡沿用与五代专题共用的独立解说。按《旧唐书》各朝本纪、人物列传及《资治通鉴》卷236—265相应段落查核政治和军事事件，辅以《新唐书》等记载。人物传记与事件共用原有 ID，分清同名、改名、赐姓与皇帝年号。

- 永贞革新保留韦执谊贬授崖州职名在纪传间的差异。唐代崖州在今海口琼山区附近，参见[海南建置沿革资料](https://www.gdwsw.gov.cn/shsy/content/post_27283.html)，地图采用现代近似位置。
- 元和削藩区分平刘辟、平吴元济及河朔重新脱离实际控制的不同阶段。淮西事件对应蔡州、郾城和唐州，使用今地近似坐标。
- 长庆会盟分821年长安结盟、822年逻些会盟和823年立碑，参照[地方政府文物介绍](https://www.gaer.gov.cn/info/1017/11690.htm)。张议潮收复沙州、唐廷授归义军节度使与河西诸州后续归属分别叙述。
- 敬宗遇害及黄巢进入长安均保留唐历纪月与公历跨年的情况。王仙芝起事年份及黄巢死亡方式在史籍之间存在差异，正文保留辨析。
- 敦煌印本馆藏号 Or.8210/P.2，咸通九年四月十五日对应868年5月11日，题记所载王玠身份为施印者。参见[英国图书馆数字馆藏](https://idp.bl.uk/collection/51FDAEAFB4A24E2E9981692A98130BC8/)。四幅实物和壁画图片的原文件、作者及许可见[图录来源](assets/suitang/SOURCES.md)。

新增地图为古地名与现代近似位置的关系图。晚唐地图包括21期新增场景和16组同年时局，隋唐总计77期、47组。
