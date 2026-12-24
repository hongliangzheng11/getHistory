# 0.12.0 应用内无外站跳转
移除 8 个用户界面组件的 12 个外链入口：事件文献、史记正文与十表底本及许可、隋唐地图/图录/馆藏、关于页 OpenCC。保留来源名称、署名、许可标识、内置原典和图片、地图数据及后台出处 URL；旧内部路由、用户学习记录不变。
回归防护：scripts/check-offline-links.cjs 检查41个UI文件83处导航均为内部路由；scripts/check-offline-links-web.cjs 在390像素手机宽度巡检42个实际页面/状态，外网全拦截，观察到0个外部锚点及0个外部网络请求，原典内部跳转通过。npm run verify 通过。
Android app.visualshiji.mobile 版本0.12.0、versionCode 12，使用原正式签名；APK 验证补记在本报告末尾。

最终验证：全站 Web（147指南、143地图、47隋唐对照）、审查 Web（26原文、162地图、972点位、跨标签页进度和IndexedDB回退）均通过。Android 35 专用模拟器飞行模式且无默认网络，用 install -r 从0.11.0升级；升级前后学习数据库记录逐值一致，启动后收藏、已读、小节、答案仍一致；事件依据展开显示离线查看原典而无外站按钮，485年搜索均田、隋唐图录以及重启通过。APK 内置 SQLite 哈希维持 AA5A8DFEE9DBBA11A174358942B296AB1241A6FA4F6539B1E9278132D3F4348B，证书哈希 41c9318033de9a248a8904bf54d87e075bac539a4a5fc935ec3e28ddd9e80299 与旧版相同。
APK 路径 release/guanshi-0.12.0-android.apk，131449425字节，SHA256 f785ceac0f6bfdc58ec9088a2b2ca924a5fa40062780ca04bd4090df588dbe8d。
本轮仅本地生成，不推送或发布 Release。
