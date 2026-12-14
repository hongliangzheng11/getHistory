# 可视化史记 · 手机试读版 0.4.0

项目在 `G:\history_app`，基于 Expo SDK 58、React Native 和 Expo Router。手机竖屏为主，浏览器预览内容宽度上限为 480 像素。

## 本地预览

在项目目录的 PowerShell 中执行 `.\start.ps1 web`，访问 [浏览器预览](http://localhost:8081)。端口以 Expo 输出为准。需要重置打包缓存时执行 `.\start.ps1 web -Clear`。首次安装依赖可使用 `npm ci`。启动脚本将临时目录、Expo 和 npm 缓存放在 G 盘。

使用 `.\start.ps1` 启动 Expo 开发服务，供匹配 SDK 的手机端开发环境访问。Web 学习记录按浏览器和站点隔离，原生使用设备上的 SQLite 存储。打包检查不能替代真机验收。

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
