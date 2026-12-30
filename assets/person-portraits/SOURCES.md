# 人物肖像素材与授权

本目录只存放观史离线使用的压缩衍生图与逐件清单；未收录原始大图/扫描PDF、浏览缓存、测试记录或签名材料。

- `manifest.json` 是逐件溯源清单。代码使用稳定的 `personId` 与现有人物记录一一对应，不按重名匹配。清单中的题名、作者、成画/拍摄年代及馆藏编号来自所列具体资料，未知字段保持未知。
- `photo` 为历史照片；`historical` 为同代或接近同代且有明确资料支持的绘画肖像；`traditional` 为明确后世绘制；`uncertain` 是成画年代未能确定的传世画像。绘画类型均不将形象当成照片或证明真实容貌。
- `downloadSha256` 为实际取得的源文件字节SHA-256（可能是馆方细节图、合法公开缩略图、原书下载页或整卷PDF，不一定是最大原件）。`downloadIsThumbnail`、`sourcePdfVolume`、`sourcePdfPage`、`renderedPageSha256`、`sourceCropSha256` 记录适用的转换层级；`sha256` 与 `width`、`height` 为随APP提供的最终图文件哈希与实际像素。保留原件URL仅作为定位证据，不等于已下载该最大文件。图片优化仅限裁剪、按比例缩小、压缩，未生成或修复人物面部。
- 图像的版权与代码许可独立。CC BY 4.0 图片保留逐件题名、作者/馆方署名、原始出处及许可文本；不得将馆方CC0/CC BY政策一概套用于其他图片。公有领域标记是对具体古老原作及忠实复制的核查结论，不是对网站全部内容的授权。不得省略 `credit` 和 `licenseEvidence`。APP采用折叠的可选中纯文本出处，不跳转外网。

主要来源政策和单件清单索引：

- 国立故宫博物院开放资料政策：https://digitalarchive.npm.gov.tw/opendata/ （个别馆藏单件记录与开放镜像逐件复核，保守遵守CC BY 4.0；部分取得公开缩略图）。
- 大都会艺术博物馆 Open Access：https://www.metmuseum.org/policies/image-resources （单件API `isPublicDomain=true` 核对）。
- 克利夫兰艺术博物馆 Open Access：https://www.clevelandart.org/open-access （单件1969.31为乾隆元年宫廷肖像、馆方提供的首人细节，CC0）。
- 哈佛图书馆公有领域数字复制政策：https://library.harvard.edu/about/policies/policy-access-digital-reproductions-works-public-domain （1743年上官周《晚笑堂竹莊画傳》六卷，逐件原书题签及页号验证）。
- 天一阁藏清康熙《无双谱》善2533：具体公开档案扫描及许可见清单，逐页核对题签。
- 近现代摄影采用清单中每张的档案、出版页（1925等）、特定馆藏开放许可或确切公有领域证据。不会将“没有版权信息”当作开放许可。

新增资源：先核准人物ID、题名/日期/作者、具体馆藏和可再发行权利；保存实际下载摘要与裁剪记录；将压缩图与记录放入本目录，运行：
```
node scripts/check-person-portraits.cjs --write
node scripts/check-person-portraits.cjs
```
再启动本地离线 Web 预览，运行 `node scripts/check-person-portraits-web.cjs`、`node scripts/check-person-portraits-all-web.cjs`、`node scripts/check-person-portraits-relations-web.cjs`。缺乏证据先不配图。所有未收录/加载失败人物使用现有姓名印章。
