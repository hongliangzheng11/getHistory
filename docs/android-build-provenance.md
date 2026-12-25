# Android 构建与源码追溯

## 正式包与测试候选

1. 先确认当前分支的全部修复、测试、`assets/library.db` 等生成结果已提交。构建器使用完整 Git HEAD SHA；正式包和测试候选均拒绝未提交、暂存、未跟踪源文件，以及 assume-unchanged / skip-worktree 隐藏标记。Windows 所有权提示通过单次 Git 命令的精确 `safe.directory` 解决，不修改用户全局 Git 配置。
2. 指定最新已分发的正式签名 APK 为基线（`-PreviousApk`）；正式包须提高 versionCode，且包含四种 Android ABI。
3. 正式包与最终验收候选都应执行本次 Expo Android prebuild，随后核查生成 Gradle/manifest 版本和签名、备份、返回键策略。不主动删除已有 Android 目录；`-ReuseNative` 只允许临时 TestCandidate，并在追溯记录中标为 nativeReused，不能当作完整原生生成过程的凭证。
4. 构建重新运行 verify（内容检查、TS/Lint、SQLite重建），在生成数据库后、prebuild 后、Gradle 后、最终暂存文件写出前重复核验 HEAD/clean。若中途源变化、DB和提交不匹配或候选已存在，拒绝交付输出。

正式构建示例（仅输出本机，不自动公开发布）：

```powershell
.\scripts\build-android-release.ps1 -PreviousApk <latest-signed-formal-apk>
```

最终验收候选示例（不发布、不进入正式 release 目录）：

```powershell
.\scripts\build-android-release.ps1 -TestCandidate -PreviousApk <latest-signed-formal-apk> -Architectures 'armeabi-v7a,arm64-v8a,x86,x86_64'
```

正式包禁止使用 `-ReuseNative`。测试候选仅表示可测试，不是已分发正式包。

## 校验追溯记录

通过最终签名/包元数据/ABI/内置数据库一致性检查后，构建器生成同名三件套：

- `.apk`：已签名 APK
- `.apk.sha256`：APK 的 SHA-256
- `.apk.build-info.json`：完整源码提交、版本名与版本号、包名、ABI、候选标记、原生是否重用、APK/嵌入数据库 SHA-256、签名证书和公钥的独立 SHA-256 指纹、UTC 构建时间

三个文件先独立暂存、校验 APK 哈希、复查源状态，再以独占方式移动到目标位置，APK 最后出现；拒绝覆盖任一旧文件。JSON 不含签名私钥、密码、签名路径或本机路径。签名证书与公钥的 SHA-256 是公有验证指纹，不是私钥。

在对应的源码提交上验证文件：

```powershell
$apk = '<local-apk-path>'
$info = Get-Content -LiteralPath ($apk + '.build-info.json') -Raw | ConvertFrom-Json
(Get-FileHash -LiteralPath $apk -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $info.apkSha256
(git rev-parse HEAD) -ceq $info.sourceCommit
(Get-FileHash -LiteralPath 'assets/library.db' -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $info.embeddedDbSha256
```

然后按候选类型和 ABI 使用已有只读检查，例如：

```powershell
.\scripts\build-android-release.ps1 -VerifyApk $apk -TestCandidate -PreviousApk <latest-signed-formal-apk> -Architectures ($info.abis -join ',')
```

正式包检查时不传 `-TestCandidate`，并选择有效的较早基线。只读 VerifyApk 不要求 clean Git，也不创建或覆盖追溯文件、不读取签名密码；它仍要求当前配置/数据库与待查包一致，且校验正式签名、包、版本、ABI、备份/返回键策略和 APK 内嵌数据库。

`sourceCommit` 表示构建各检查点上已验证的跟踪源提交，`apkSha256` 表示本次签名输出的实际字节。该记录不是独立签名的供应链证明，也不意味着生成 native 目录、缓存工具链、第三方依赖完全隔离或 APK 可逐字节复现；应避免在构建期间编辑源文件（检查点之间的临时修改再恢复不保证可检测）。如须更强抗篡改证明，应在独立、只读的固定提交工作区与锁定工具链中完成并签名构建证明。

