# 观史自动验收


GitHub Actions 工作流 .github/workflows/verify.yml 只做验证，不签名、不发布、不推送文件。提交 main、针对 main 的 PR、手动触发时运行。

- Node 24.21.0 与 lockfile 安装；校验已提交 SQLite、肖像清单及图片哈希。
- npm run verify：全量数据、业务和导航断言、TypeScript、Lint、数据库重建；要求已提交数据库及生成清单保持一致。
- Chromium 使用独立工具目录和本机离线 Expo 预览；运行 npm run test:all:web，另用 dev-only 开关验证隐藏的学习备份，不改变正常界面。
- Windows 作业只运行 Android 发布策略及合成 Git 追溯测试，不读取签名资料。
- 时间与内存性能基线单独执行，避免以混合负载的托管 runner 时间作为产品门禁。正式 APK 在受控本地环境按发布脚本签名。

GitHub 托管工作流需在源码获准推送后实际运行验证；本地验证不是远端 CI 成功的证明。参考：GitHub 官方 actions/checkout 和 actions/setup-node 的 README、Playwright CI 文档。
