# 观史 · 手机试读版 0.8.0

项目在 `G:\history_app`，基于 Expo SDK 58、React Native 和 Expo Router。手机竖屏为主，浏览器预览内容宽度上限为 480 像素。

## 本地预览

在项目目录的 PowerShell 中执行 `.\start.ps1 web`，访问 [浏览器预览](http://localhost:8081)。端口以 Expo 输出为准。需要重置打包缓存时执行 `.\start.ps1 web -Clear`。首次安装依赖可使用 `npm ci`。启动脚本将临时目录、Expo 和 npm 缓存放在 G 盘。

使用 `.\start.ps1` 启动 Expo 开发服务，供匹配 SDK 的手机端开发环境访问。Web 学习记录按浏览器和站点隔离，原生使用设备上的 SQLite 存储。打包检查不能替代真机验收。

## 0.8.0 春秋诸侯

应用显示名改为《观史》。保留原应用标识、链接协议和本地学习记录键。页面和数据库共用同一套事件与人物编号。本轮没有增加复习题。

- [分章精读](http://localhost:8081/unit?topic=spring)按主题串起 15 章、107 件事。主时间线将其中 101 件按年代分为 6 段，另 6 件在战国初期。近似年代用于排序，不据此推定具体年份。事件手动标记读完，打开页面只记为浏览。
- [王室与列国](http://localhost:8081/unit?topic=spring&view=states)有 18 份档案，含王室、强国和小国。世系仅选列有关君主。可跳往邻国、相关人物和事件。
- [人物](http://localhost:8081/unit?topic=spring&view=people)有 234 位，33 位配分段生平，其他为人物小传与编年链接。[重耳的一生](http://localhost:8081/detail/person-jinwen)是首篇约三千字长读。[行迹图](http://localhost:8081/unit?topic=spring&view=map)以站点顺序展示四人经历，省略往返与具体行进路线。
- [典故](http://localhost:8081/unit?topic=spring&view=stories)收录 50 条故事与出处，[制度](http://localhost:8081/unit?topic=spring&view=terms)收录 30 条。试搜“重耳”“退避三舍”“公元前632年”。
- 94 个事件直达内置《史记》原文段落，其余 13 个附《左传》选句和释义。专题与条目不再显示参考列表。古文、年表与相关篇目默认收起，白话释义保留。点“展开古文”可从上次位置继续，主动定位原文或年表时直接打开目标段落或行。详见[校读说明](DATA_SOURCE_AUDIT.md)和[验收记录](preview/spring-v08/SELF_CHECK.md)。

## 0.7.0 全专题学习与地图中文对应

[全部专题](http://localhost:8081/topics)中的其余11个专题统一提供脉络、人物关系、人物精读、制度、地图、图录六个学习页面，覆盖上古至1949年。新增33篇重点事件的转折、长期影响和重读问题，扩写35位人物生平，补充33条制度说明。原有篇目阅读、收藏和复习沿用同一条目与学习记录。

- [三国专题](http://localhost:8081/unit?topic=three)可从官渡、赤壁、高平陵等事件进入精读，再对照人物关系与政权节点。
- [宋辽夏金专题](http://localhost:8081/unit?topic=song)分别呈现并立政权，避免把诸国皇位画成同一家族的连续继承。
- 11个专题各有3个地图阶段，共33个阶段、82处事件与地名关联。地图使用中文和现代近似坐标定位，不复原精确古代疆界，也没有增加连续年份动画。
- 隋唐7张地图新增130处重点地名的中文对照。中文层默认开启，放大显示更多名称。可展开中外文表，点击中文定位，或关闭中文层查看原图。原图的其他文字仍保留，来源及年代辨误见[地图资料](assets/suitang/atlas/SOURCES.md)。
- 新增图录提供11张学习结构图，以及博物馆图版、古籍原典的对读入口。文物原图在来源网站查看，需要联网。未将这些学习图称为文物实拍或建筑复原。

新增解说、制度词条可被全局搜索检索。SQLite快照同步保存35位人物的扩写生平、33篇事件深化内容、11个专题导览、地图中文标注和参考资料。各专题的内容数量和深度仍有差异，后续可逐篇继续加深。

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

- 从首页进入[秦末与楚汉](http://localhost:8081/unit)，选择地点或人物，按四个阶段阅读 14 个事件，最后点专题复习。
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
