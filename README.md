# 观史 · 手机随身读史 0.14.0（全时期深化候选）

本地候选共470篇历史文章，全部19个历史时期统一分层，新增83篇、48位人物；原0.13.0内容及阅读位置继续保留，原版0.12.0无外部跳转行为不变。本次仅源码候选，未生成或发布新APK。详见 [全时期深化记录](docs/all-era-deepening.md)。

本地候选：西周14篇、春秋101篇（专题107篇）、战国43篇。已区分重大节点、具体事件、延伸研读与综合总览，保留0.12.0的应用内无外站跳转和既有学习数据。当前仅源码候选，尚未生成或发布新APK；完整范围见 [三时期深化记录](docs/zhou-states-granularity.md)。

本地 0.11.0：353 篇事件、1132 位人物、346 个研读指南。详见 [第一轮修复报告](docs/first-round-1224.md)。本次未推送或发布新 Release；以下 0.10.0 段落保留为基线记录。

## 当前版本进度

覆盖19个历史分期、12个专题，收录《史记》130卷、349个事件、1130位人物和342个精读问题、190道复习题。349篇事件均有独立分节解说，其中春秋专题本地补编101篇，详情见[春秋补编校读记录](docs/spring-101-edition.md)。0.9.0 已发布包是历史快照，包含248篇独立正文及101篇旧提纲。本地0.10.0包含全部349篇独立正文。

隋唐专题581—907年全部12阶段已完成，75篇独立事件正文、293位关联人物、251条人物关系、77期分期中文地名图、47组同年时局。春秋专题全部15章已在本地补编分支完成校读。

当前版本包含应用源码、离线数据库 `assets/library.db`、数据来源记录和开发路线。`npm run verify` 与390×844手机宽度下的 `npm run test:web` 均已通过，SQLite完整性正常、无外键异常。验收详情见 [阅读验收记录](docs/reading-check.md) 与 [12月21日复审修复验收记录](docs/review-1221-fixes.md)。

## Android 离线安装版

Android 应用包名为 app.visualshiji.mobile，本地候选版本为0.10.0（versionCode 10），已发布0.9.0的versionCode为9。发布构建将 JavaScript、图片、历史正文和 assets/library.db 一起打入 APK。首次启动及离线阅读、收藏、古文搜索无需运行 Metro 或连接服务器。外部史料链接需要网络。

由源码构建时先安装项目依赖、运行 npm run verify，再用 npx expo prebuild --platform android --no-install 生成原生工程，在 android 目录运行 gradlew :app:assembleRelease（Windows 使用 gradlew.bat）。Java、Android SDK、NDK、构建工具版本以生成工程和 React Native 版本目录为准。发布配置使用项目专用 release 签名；构建脚本从本地环境读取密钥，校验旧版证书、版本号及 APK 内数据库。用 apksigner verify --print-certs 核对最终 APK 的证书指纹；如果发过旧版，也须与旧版证书比对。私钥与密码仅在本地安全保存。本地已生成 release/guanshi-0.10.0-android.apk（约125.3 MiB），附 SHA-256 校验文件。可通过手机文件管理器打开并覆盖安装，已在 Android 35 断网模拟器验证旧0.9.0学习记录保留及本地 SQLite 加载。完整构建命令为 powershell -File scripts/build-android-release.ps1，环境及完整校验详见复审修复验收记录。

## 读史

[读史](http://localhost:8081/chapters)可按原书、时代和主题阅读。130 卷各有导读、延伸篇目和选译。共 180 处选译，其中 115 处为短选句，包含卷二十二与二十七的《索隐》片段。106 卷目前仅译篇首短句，17 卷有两处及以上选译，可在原书目录点“多处选译”筛选。尚未全译。

- 十篇表各配一个读表示范。[十二诸侯年表](http://localhost:8081/detail/shiji-014)的示范可跳至原表第 210 行，横看前 632 年周、鲁、晋、楚各栏的记事。翻行后收起再展开，可接着读。
- 八篇书各增两段正文选译与难点说明。从[礼书](http://localhost:8081/detail/shiji-023)选“人有所求，为什么要制礼”，点“查看对应古文”可核原段。
- [廉颇蔺相如列传](http://localhost:8081/detail/shiji-081)补齐从出使到将相和好的八段选译。可从目录直达，也可搜索“完璧归赵”“渑池之会”“负荆请罪”。
- [人物](http://localhost:8081/people)共 1130 位。帝辛归先秦，苻坚归三国两晋，刘备在秦汉和三国两晋均可查。黄巾起义的月份节点可以进入卢植、皇甫嵩、朱儁等人的传记。

## 事件长文

[黄巾起义](http://localhost:8081/detail/event-yellow-turban)提供六节连贯解说，涵盖东汉末年背景、张角与太平道、提前发动、184年各地战局、主力失利及后续影响。页面附农历月份顺序和后续事件入口。每节可展开或收起，适合手机分段阅读。主要纪年按《后汉书》《资治通鉴》核对，资料地址保存在 `src/data/yellowTurban.ts`，前端不显示参考列表。

上古至西周现有十篇分节长文：[五帝叙事](http://localhost:8081/detail/event-five-emperors)、[尧舜禅让与禹受命](http://localhost:8081/detail/event-yu-and-shun)、[禹、启与夏的世次](http://localhost:8081/detail/event-xia-lineage)、[夏商易代](http://localhost:8081/detail/event-xia-end)、[商汤建商](http://localhost:8081/detail/event-shang-start)、[盘庚迁殷](http://localhost:8081/detail/event-pan-geng)、[牧野之战](http://localhost:8081/detail/event-shang-end)、[周武王克商](http://localhost:8081/detail/event-zhou-start)、[周公辅政](http://localhost:8081/detail/event-zhou-gong)、[西周结束](http://localhost:8081/detail/event-western-end)。正文区分传世叙事、考古可证部分与现代断代约数。编辑依据见 `src/data/earlyArticles.ts`。

[晚清变局专题](http://localhost:8081/unit?topic=qing)包含16篇深度解说、96节正文、156个顺序节点，覆盖从虎门销烟到清帝退位、临时约法。新增9篇事件、重写7篇，新增71位人物、扩写6位已有传主，晚清专题有81位关联人物。分六阶段阅读、10个同年时局对照、20期中文地名图。条约原文、传记卷次及查核记录保存在晚清数据模块与 DATA_SOURCE_AUDIT.md。

秦汉新增六篇，从[秦统一](http://localhost:8081/detail/event-qin-unification)、[秦始皇之死](http://localhost:8081/detail/event-qin-death)、[陈胜吴广起事](http://localhost:8081/detail/event-chen-she)、[巨鹿之战](http://localhost:8081/detail/event-julu)、[垓下之围](http://localhost:8081/detail/event-gaixia)读到[汉朝建立](http://localhost:8081/detail/event-han-founded)，现由 `src/data/statesLate.ts`、`src/data/chuQin.ts`、`src/data/chuWarEarly.ts`、`src/data/chuWarLate.ts` 和 `src/data/hanWestern.ts` 维护。两汉间至南北朝新增十篇，包括[王莽新朝](http://localhost:8081/detail/event-xin-dynasty)、[东汉建立](http://localhost:8081/detail/event-eastern-han)、[蔡伦改进造纸术](http://localhost:8081/detail/event-paper)、[永嘉之乱](http://localhost:8081/detail/event-yongjia)、[东晋建立](http://localhost:8081/detail/event-eastern-jin)、[淝水之战](http://localhost:8081/detail/event-fei-river)、[刘宋建立](http://localhost:8081/detail/event-liu-song)、[北魏统一北方](http://localhost:8081/detail/event-north-unified)与[孝文帝迁洛](http://localhost:8081/detail/event-luoyang-move)，现由 `src/data/hanLater.ts` 和 `src/data/medievalArticles.ts` 维护。

民国至1949年新增八篇：[南京临时政府与清帝退位](http://localhost:8081/detail/event-republic-start)、[五四运动](http://localhost:8081/detail/event-may-fourth)、[北伐](http://localhost:8081/detail/event-northern-campaign)、[九一八事变](http://localhost:8081/detail/event-mukden)、[全民族抗战](http://localhost:8081/detail/event-war-resistance)、[日本投降与抗战胜利](http://localhost:8081/detail/event-victory)、[国共内战](http://localhost:8081/detail/event-civil-war)、[中华人民共和国成立](http://localhost:8081/detail/event-prc-founding)。资料见 `src/data/republicArticles.ts`。

[东汉末与三国](http://localhost:8081/unit?topic=three)有 26 个事件、86 位关联人物。从董卓入京到赤壁的五篇共 31 节、44 个时间节点。点“查看事件顺序”可以按节点读人物传记。搜索“乌巢”可打开官渡第 5 节，“草船借箭”会定位到赤壁篇的史书与小说辨析。

本轮新增徐州、江东、河北、荆州继承与湘水划界五篇，扩写益州和关羽败亡两篇。七篇共 43 节、77 个时间节点，新增 19 位人物传记。

新一轮新增汉中争夺、白帝托孤、蜀汉后期执政、淮南三次动荡、曹髦遇害和西陵之变，重写三国建国、夷陵、北伐、高平陵、魏灭蜀、晋代魏与晋灭吴。13篇共77节正文、104个事件节点，新增25位人物。专题现在有八个阅读阶段。

在三国专题“脉络”页选择“重点事件精读”，26 个问题均可直接打开解说，包含[官渡的胜者为什么花了四年才打下邺城](http://localhost:8081/detail/event-guandu?section=5)。选节后可从首页、专题阶段目录或“我的 → 在读”继续。在最后一节点击“标记本篇已读完”可单独记录事件进度，不计入《史记》已读卷数。见[手机宽度验收记录](docs/reading-check.md)。

除黄巾起义，沿东汉末至西晋统一主线另有二十五篇分节长文。

- 东汉末：[董卓入京](http://localhost:8081/detail/event-dongzhuo-crisis)、[徐州易主](http://localhost:8081/detail/event-xuzhou)、[孙策与江东](http://localhost:8081/detail/event-sun-jiangdong)、[献帝迁许](http://localhost:8081/detail/event-emperor-xu)、[许下屯田](http://localhost:8081/detail/event-xu-tuntian)、[官渡之战](http://localhost:8081/detail/event-guandu)、[河北易手](http://localhost:8081/detail/event-yuan-hebei)、[刘表身后](http://localhost:8081/detail/event-jingzhou-succession)、[赤壁之战](http://localhost:8081/detail/event-red-cliffs)、[刘备取得益州](http://localhost:8081/detail/event-yizhou)、[湘水划界](http://localhost:8081/detail/event-xiangshui)、[汉中争夺](http://localhost:8081/detail/event-hanzhong)、[荆州易手](http://localhost:8081/detail/event-jingzhou)。
- 三国：[魏蜀吴相继建立](http://localhost:8081/detail/event-three-kingdoms-start)、[夷陵之战](http://localhost:8081/detail/event-yiling)、[白帝托孤](http://localhost:8081/detail/event-baidi-reunion)、[诸葛亮北伐](http://localhost:8081/detail/event-northern-expeditions)、[蜀汉后期](http://localhost:8081/detail/event-shu-late-rule)、[高平陵之变](http://localhost:8081/detail/event-gaopingling)、[淮南动荡](http://localhost:8081/detail/event-huainan-rebellions)、[曹髦遇害](http://localhost:8081/detail/event-cao-mao)、[魏灭蜀汉](http://localhost:8081/detail/event-shu-fall)。
- 西晋：[司马炎代魏建晋](http://localhost:8081/detail/event-jin-founded)、[西陵之变](http://localhost:8081/detail/event-xiling)、[西晋灭吴](http://localhost:8081/detail/event-jin-unification)。

[两晋与南北朝](http://localhost:8081/unit?topic=division)有18个事件、63位关联人物，新增或重写15篇、90节、122个事件节点、37位新增传主及7位扩写人物。六个阅读阶段覆盖西晋、十六国、东晋、南北朝及隋统一过程。打开“同年政权分布”，可选择9个代表年份，查看当时的主要政权及都城。地图11期按西晋、东晋十六国、南北朝分组。

[五代与宋辽夏金](http://localhost:8081/unit?topic=song)有20个事件、92位关联人物。本轮新增9篇事件并重写11篇，合计120节正文、182个时间节点；新增73位人物并扩写14位既有传主。六阶段精读从五代政权更替一直读到崖山；15个同年政权快照支持切换，17期中文地名图分五代、北宋、宋金与元三组。

[元明与清前期](http://localhost:8081/unit?topic=empire)有21个事件、102位关联人物。本轮新增11篇并重写8篇，合计114节、174个顺序节点，新增82位传主并扩写8位已有传主。七阶段覆盖从元末到1793年，13个政权对照年份、22期中文地名图和明清异时并立政权的独立纪年已接入。

- 新增：[八王之乱](http://localhost:8081/detail/event-eight-princes)、[汉赵与成汉](http://localhost:8081/detail/event-sixteen-beginnings)、[前秦统一北方](http://localhost:8081/detail/event-former-qin-unified)、[宋齐梁更替](http://localhost:8081/detail/event-southern-succession)、[六镇与东西魏](http://localhost:8081/detail/event-six-towns)、[侯景之乱](http://localhost:8081/detail/event-houjing)、[北周灭齐](http://localhost:8081/detail/event-north-qi-zhou)。
- 深化：[永嘉之乱](http://localhost:8081/detail/event-yongjia)、[东晋建立](http://localhost:8081/detail/event-eastern-jin)、[淝水之战](http://localhost:8081/detail/event-fei-river)、[刘裕建宋](http://localhost:8081/detail/event-liu-song)、[北魏统一北方](http://localhost:8081/detail/event-north-unified)、[孝文帝迁洛](http://localhost:8081/detail/event-luoyang-move)、[杨坚建隋](http://localhost:8081/detail/event-sui-start)、[隋灭陈](http://localhost:8081/detail/event-sui-unification)。

全库 349 个事件均有分节解说，支持全文检索。当前349篇均有独立分节解说，旧提纲数为0。[安史之乱](http://localhost:8081/detail/event-anshi-rebellion)另设 755—763 年的 13 个节点，6 处可直接打开分事件。接续阅读按专题阶段和具体关联安排。正文出处可在默认折叠的“本文依据”查看，已收录《史记》卷支持离线跳转。运行 `npm run library` 会将全部 349 篇写入 `assets/library.db` 的 `event_articles` 表。春秋事件另有史料选段、典故与专题导读，隋唐事件另有名词和前因后续。

中晚唐从永贞革新到迫迁洛阳、白马驿之祸的18篇均有六节独立解说，含事件起因、关键选择、后续影响、时间节点及相关人物，见 `src/data/suitang/yuanheDetails.ts`、`lateCourtDetails.ts`、`lateTangDetails.ts`，另与既有唐亡篇联读。可从[河朔再变](http://localhost:8081/detail/event-three-return)、[甘露之变](http://localhost:8081/detail/event-ganlu)、[黄巢入长安](http://localhost:8081/detail/event-huang-capital)和[唐亡](http://localhost:8081/detail/event-tang-end)连续阅读。

项目在 `G:\history_app`，基于 Expo SDK 58、React Native 和 Expo Router。手机竖屏为主，浏览器预览内容宽度上限为 480 像素。

## 本地预览

在项目目录的 PowerShell 中执行 `.\start.ps1 web`，访问 [浏览器预览](http://localhost:8081)。端口以 Expo 输出为准。需要重置打包缓存时执行 `.\start.ps1 web -Clear`。首次安装依赖可使用 `npm ci`。启动脚本将临时目录、Expo 和 npm 缓存放在 G 盘。

使用 `.\start.ps1` 启动 Expo 开发服务，供匹配 SDK 的手机端开发环境访问。Web 学习记录按浏览器和站点隔离，原生使用设备上的 SQLite 存储。打包检查不能替代真机验收。

## 迭代与验收

下一轮选题见[补编目录](docs/history-roadmap.md)。仅标记为拟增的条目尚未上线。以下示例把读者目标、要交付的内容和验收路径写在一起。

> 让读者看懂长社、广宗、宛城三处战况之间的关系。交付可从月份进入的将领传记，并同步离线库。验收时从黄巾起义进入朱儁生平，再回到原事件。搜索“朱俊”应命中同一人，卢植与陆贽要各自独立。保留原有收藏和进度。

在项目目录运行 `npm run verify`，检查内容、学习记录兼容性、类型与代码规范，最后重建并核对离线库。界面改动另在手机宽度检验点击、定位和返回。[阅读验收记录](docs/reading-check.md)包含实测路径、截图和未验证范围。

## 0.8.0 春秋诸侯

应用显示名改为《观史》。保留原应用标识、链接协议和本地学习记录键。页面和数据库共用同一套事件与人物编号。本轮没有增加复习题。

- [分章精读](http://localhost:8081/unit?topic=spring)按主题串起 15 章、107 件事。主时间线将其中 101 件按年代分为 6 段，另 6 件在战国初期。近似年代用于排序，不据此推定具体年份。事件手动标记读完，打开页面只记为浏览。
- [王室与列国](http://localhost:8081/unit?topic=spring&view=states)有 18 份档案，含王室、强国和小国。世系仅选列有关君主。可跳往邻国、相关人物和事件。
- [人物](http://localhost:8081/unit?topic=spring&view=people)有 234 位，33 位配分段生平，其他为人物小传与编年链接。[重耳的一生](http://localhost:8081/detail/person-jinwen)是首篇约三千字长读。[行迹图](http://localhost:8081/unit?topic=spring&view=map)以站点顺序展示四人经历，省略往返与具体行进路线。
- [典故](http://localhost:8081/unit?topic=spring&view=stories)收录 50 条故事与出处，[制度](http://localhost:8081/unit?topic=spring&view=terms)收录 30 条。试搜“重耳”“退避三舍”“公元前632年”。
- 94 个事件直达内置《史记》原文段落，其余 13 个附《左传》选句和释义。专题与条目不再显示参考列表。古文、年表与相关篇目默认收起，白话释义保留。点“展开古文”可从上次位置继续，主动定位原文或年表时直接打开目标段落或行。详见[校读说明](DATA_SOURCE_AUDIT.md)和[验收记录](preview/spring-v08/SELF_CHECK.md)。

## 0.7.0 全专题学习与地图中文对应

[全部专题](http://localhost:8081/topics)中的其余11个专题统一提供脉络、人物关系、人物精读、制度、地图、图录六个学习页面，覆盖上古至1949年。收录171篇重点事件的转折、长期影响和导读问题，分段扩写42位已有传主生平，收录102条专题制度说明（含春秋30条）。原有篇目阅读、收藏和复习沿用同一条目与学习记录。

- [三国专题](http://localhost:8081/unit?topic=three)可从官渡、赤壁、高平陵等事件进入精读，再对照人物关系与政权节点。
- [宋辽夏金专题](http://localhost:8081/unit?topic=song)分别呈现并立政权，避免把诸国皇位画成同一家族的连续继承。
- 三国专题有13期地名图，两晋与南北朝有11期，五代与宋辽夏金有17期，元明与清前期有22期，晚清变局有20期，民国与近代转型有17期，其余五个非隋唐专题各有三期。合计115个阶段、409处事件与地名关联。三国图可保留当前地点切换时期，比较江陵的归属和作用。地图使用中文和现代近似坐标定位，不复原精确古代疆界，也没有增加连续年份动画。
- 隋唐7张地图新增130处重点地名的中文对照。中文层默认开启，放大显示更多名称。可展开中外文表，点击中文定位，或关闭中文层查看原图。原图的其他文字仍保留，来源及年代辨误见[地图资料](assets/suitang/atlas/SOURCES.md)。
- 新增图录提供11张学习结构图，以及博物馆图版、古籍原典的对读入口。文物原图在来源网站查看，需要联网。未将这些学习图称为文物实拍或建筑复原。

新增解说、制度词条可被全局搜索检索。SQLite快照同步保存人物生平、195篇事件深化内容、12个专题导览、地图中文标注和参考资料。各专题的内容数量和深度仍有差异，后续可逐篇继续加深。

运行 `npm test` 验证资料关联与已读/复习兼容性，运行 `npm run library` 重建离线数据库。版本检查结果与截图见[自检记录](preview/topics-v07/SELF_CHECK.md)。

## 隋唐地图与藩镇变迁

- [疆域图](http://localhost:8081/unit?topic=tang&view=territory)收录 7 幅历史地图。选时期，再点图下的地点自动放大，可拖动并用加减按钮缩放。点“全图”复位。选“读图辨误”可核对安东、北庭两处建制的年代。
- [藩镇变迁](http://localhost:8081/unit?topic=tang&view=commands&year=820)可在 6 个年份之间切换。点成德，再切换 822 年，比较同一地区的主帅和朝廷任命。关闭追踪后，切换年份自动定位当年重点。
- [事件图](http://localhost:8081/unit?topic=tang&view=map&year=756)保留原有的古今地名与事件路线。地图数据、图像许可与局限见[地图来源](assets/suitang/atlas/SOURCES.md)。
- 运行 `npm test` 检查地图文件与读图位置、事件关联、年份和手机点击区域。所有图像均为本地资源，打开外部史料页需要网络连接。

## 隋唐专题第二阶段

[历史地图](http://localhost:8081/unit?topic=tang&year=756)可切换十个关键年份，点古地名查看今天的位置及相关事件。[李唐家谱](http://localhost:8081/unit?topic=tang&view=family)从李渊开始，选中姓名后可以转向父母、子女、配偶或前后任。选李显、李旦可对照两次在位。

[人物精读](http://localhost:8081/unit?topic=tang&view=people)提供八篇扩写传记。[图录](http://localhost:8081/unit?topic=tang&view=gallery)区分实拍、建筑复原示意和历史场景，素材说明见[图片和地理数据](assets/suitang/SOURCES.md)。事件精读从[玄武门之变](http://localhost:8081/detail/event-xuanwu)、[武则天称帝](http://localhost:8081/detail/event-wu-zhou)、[安史之乱](http://localhost:8081/detail/event-anshi-rebellion)、[黄巢起义上篇](http://localhost:8081/detail/event-huang-rise)及[下篇](http://localhost:8081/detail/event-huang-capital)进入。

地图、家谱、事件深读、人物传记数据分别见 `src/data/suitang/` 下的 `atlas.ts`、`family.ts`、`depth.ts`、`lives.ts`。事件和传记的正文还会写入检索库。地图、家谱、插图、阅读提示和出处由本地模块提供。

## 试读路径

- [全部专题](http://localhost:8081/topics)按时间排列 12 个专题，覆盖 19 个分期。各专题使用所选事件的时间范围，分期页保留王朝起止纪年。相邻专题共用同一条目的阅读记录。
- 在[东汉末与三国](http://localhost:8081/unit?topic=three)点赤壁查看详情，返回后切换诸葛亮、刘备等人物。每个专题可以独立答题，在“我的”里可以跨专题复习。
- 在[隋唐兴亡](http://localhost:8081/unit?topic=tang)依次查看脉络、帝王、人物、制度、地名。进入[第八节安史之乱](http://localhost:8081/unit?topic=tang&chapter=anshi-rebellion)可查看事件之间的前因后续与对照，或直接[按节复习](http://localhost:8081/review?topic=tang&chapter=anshi-rebellion)。
- 从[隋唐兴亡](http://localhost:8081/unit?topic=tang)读运河，再从[元明与清前期](http://localhost:8081/unit?topic=empire)读郭守敬主持开通通惠河，比较运输枢纽的变化。

- 从首页进入[秦末与楚汉](http://localhost:8081/unit)，选择地点或人物，按六个阶段阅读 16 个事件，最后点专题复习。
- 在时间线展开西汉后期至东汉，依次查看官渡、赤壁、益州、荆州。三国分期也有返回赤壁的前史入口。
- 搜索“王侯将相宁有种乎”，在《陈涉世家》阅读高亮原文，点段后按钮查看白话，再返回原段。
- 搜索“公元前221年”对照《六国年表》。卷二十二可以按“前104年”核对改历记录。点击当前行号可直接跳行。
- 打开篇目只记浏览，手动确认后才计入已读。原文按段落、表格按所在原表行号续读。复习按答题记录安排，错题可立即重练，也可到期复习。

## 数据与验证

- `src/data/suitang/` 保存隋唐专题的分期、事件、人物、关系、制度、题目与出处。复习链接用每节第一件事的标识定位，调整分节时需兼容旧链接。
- `units.ts` 维护专题目录、分段、地名和人物关系。`expansion.ts` 和 `bridges.ts` 保存新增事件和人物，`unitSources.ts` 对应参考资料，`unitQuiz.ts` 保存可回看事件的专题题目。

- `src/data/shiji.ts` 合并人物、事件、篇目与双向关联。古文段落和原表分别来自 `classical-shiji.json` 和 `shiji-tables.json`。
- `chu.ts`、`encounters.ts`、`timeline.ts`、`timeline-event-details.ts` 与 `history.ts` 为学习条目及相关资料。更改原文后须校验节选、题目锚点和内容。
- 用 Node.js 24 运行 `npm test` 检查学习行为和资料一致性，`npm run library` 重建 `assets/library.db` 并检查双向关系、外键与检索一致性。应用源数据修改后需重新构建。
- 原生搜索按需加载 SQLite 快照。指纹或架构不匹配时回退到本地文本。Web 直接用本地文本搜索。复习与收藏在单独的存储键中，内容数据库更新不会重写个人记录。
- `npm run lint` 与 `npx tsc --noEmit` 检查代码。三端静态资源可用 `npx expo export --platform all` 打包。
- 数据来源、格式与校读边界见 [DATA_SOURCE_AUDIT.md](./DATA_SOURCE_AUDIT.md)。

## 民国与近代转型与学习路径修复

[民国专题](http://localhost:8081/unit?topic=modern)覆盖1912—1949年，16个事件（含与晚清共用的共和建立）、46位关联人物。新增8篇、深化7篇，合计15篇90节、130个顺序节点与64个跳转节点；新增34位人物并补写蔡元培、张学良。分五阶段阅读，9组同年时局对照、17期中文地名图。地图用现代近似坐标，不绘精确历史疆界。

修复跨年月与年代范围索引、可见正文检索、时间线起始年排序、年表折叠后的续读、精读问题定位、楚汉题数、人物跨专题选题；搜索和人物页首批40项，可继续加载。事件进度同时保留小节标题标记，内容重排时按原标题恢复，已删除小节明确提示。我的页面可单独清除最近浏览。

完整验证用 `npm run verify`。在已有 Web 服务下用 `npm run test:web` 运行隔离浏览器回归，需能加载 Playwright Core（可通过 GUANSHI_PLAYWRIGHT_MODULE 指定安装路径），GUANSHI_CHROME_PATH 可指定本机 Chrome，GUANSHI_WEB_URL 可覆盖本地预览地址。测试使用独立浏览器上下文和人工测试记录。


### 战国、秦汉首轮深化

- [战国与秦统一](http://localhost:8081/unit?topic=states)共六阶段、22篇独立事件、76位关联人物，16期中文事件地名图和8个同年列国时局对照。新增魏文侯改革、齐魏桂陵与马陵战事、秦取巴蜀与五国伐齐。
- [西汉与东汉](http://localhost:8081/unit?topic=han)延伸到184年，六阶段、18篇独立事件、56位关联人物，18期中文事件地名图和9个同年时局对照。新增汉匈战争、推恩令、霍光辅政、盐铁会议、西域都护、外戚宦官与党锢之祸。
- 两专题40篇含逐节白话解说、时间节点、事件及传记跳转和直达答复小节的导读。新增78位人物，涉及多项制度及军事、外交活动。古籍及研究出处存于数据源中。地图采用古地名及今地近似定位，争议年份和地点给出说明。
- 后续秦末与楚汉专题已完成首轮补编。


### 秦末与楚汉首轮深化

- [秦末与楚汉](http://localhost:8081/unit?topic=chu)共六阶段、16篇独立事件与59位关联人物，15期中文事件地名图、9个同年时局对照。重写13篇事件，新增项羽分封十八王与齐地反抗、韩信攻齐与郦食其之死2篇，与已有汉朝建立篇联读。
- 新增39位人物，包括田荣、田横、郦食其、蒯通、陈馀、李左车、王离、龙且及十八王分封的相关人物。淮阴侯韩信与韩王信使用不同人物 ID。扩写刘邦、项羽、韩信、张良、萧何、范增、章邯、彭越、英布、陈平的生平。
- 秦汉交界的传统十月岁首、汉元年十二月鸿门宴、汉三年冬井陉及汉五年垓下保留原书纪月。历史地名图为近似定位，对安阳、固陵、垓下等争议位置给出说明。
- 秦末楚汉后已完成隋唐早期补编。


### 隋唐早期深化（581—649年）

- [隋唐兴亡](http://localhost:8081/unit?topic=tang)的前四阶段，开皇建国、大业工程与隋末变局、从关中到天下、贞观治世与远方，共26篇独立事件正文。本轮替换24篇原提纲，144节新正文、200个时间节点。保留原有建隋与灭陈的独立详解。
- 新增16位相关人物并扩写杨坚、杨广、李渊、高颎、杨素和宇文恺六位既有传主。当阶段隋唐专题有157位关联人物。
- [隋唐早期地名图](http://localhost:8081/unit?topic=tang&view=early-map)覆盖上述26篇事件，按开皇、大业、武德和贞观共25期切换。另有10个同年时局对照，导读问题直达事件解说对应小节。
- 此阶段完成时尚余148篇旧提纲。后续继续高宗与武周、复唐与开元。

### 高宗、武周及开元天宝深化（649—754年）

- [隋唐兴亡](http://localhost:8081/unit?topic=tang)的第五至七阶段新编18篇独立事件详解，108节正文、163个时间节点。高宗辅政、永徽律疏、武周政局、复唐政变、开元治理和盛唐交流均补足缘由、经过及长期影响。
- 新增36位人物传记及事件关联，包括王皇后、李弘、薛仁贵、上官婉儿、神龙政变五王、张说、裴耀卿等。新稿保留既有事件 ID。
- [分期地名图](http://localhost:8081/unit?topic=tang&view=early-map)新增高宗武周、复唐开元、天宝三组18期地图，共43期。新增11组同年时局，共21组。
- 当阶段尚余130篇旧提纲，随后继续安史之乱及战后军镇、财赋。

### 安史之乱及战后军镇与财赋（755—794年）

- [安史之乱](http://localhost:8081/detail/event-anshi-rebellion)总述保留13个时间节点与6条分事件入口，增加河北、睢阳抵抗及战乱民生一节。第八、九阶段完成11篇原提纲重写，共66节、126个顺序节点，详细解说马嵬、灵武、两京收复、燕政权内变、河朔三镇、吐蕃入长安、盐政漕运、两税法、奉天之难及苍山会盟。
- 新增41位人物并深化20位已有传主，补充哥舒翰、颜真卿、张巡、李嗣业、仆固怀恩、李晟等传记及20条可追读的人物关系。
- [安史至中唐地名图](http://localhost:8081/unit?topic=tang&view=early-map&anchor=anshi-rebellion)新增13期，可分期查看两京、不同军镇、财赋运输与南诏外交地点。新增10组同年时局，隋唐分期地图共56期、同年时局31组。
- 当阶段尚余119篇旧提纲，随后18篇隋唐提纲全部补齐。

### 永贞至元和、晚唐朝局与边地、民变与唐亡（805—907年）

- [隋唐专题](http://localhost:8081/unit?topic=tang)最后三阶段18篇原提纲全部换为独立详解，108节、182个时间节点，另联读原有907年唐亡篇。全专题75篇均有独立正文。
- 新增59位人物、扩写41位既有传主、增44条人物关系，从王叔文、裴度、李愬到张议潮、王仙芝、黄巢、田令孜与朱温等，可由事件上的节点进入传记。
- [中晚唐分期地名图](http://localhost:8081/unit?topic=tang&view=early-map&anchor=yongzhen)新增21期地名图、16组同年时局，覆盖元和削藩、唐蕃会盟、归义军、黄巢南下与入长安、凤翔与东迁洛阳等历史空间。
- 新增唐蕃会盟碑、张议潮出行图局部及868年《金刚经》卷首、卷末题记四幅历史实物与壁画图，出处及许可见 [图录来源](assets/suitang/SOURCES.md)。
- 0.9.0 发布时剩余101篇旧提纲皆属春秋专题，后续已在0.10.0补齐。离线资料随 assets/library.db 更新。
