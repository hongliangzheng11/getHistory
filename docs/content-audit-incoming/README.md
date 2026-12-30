# 本轮审核输入（独立批次，不直接编辑共同源文件）
文章审核文件名 articles-*.json，关系审核文件名 relations-*.json。格式参见 src/data/contentAudit.ts。每个 eventId 或无序关系 pair 只能存在一个最终审核记录；修订已交记录时明确替换原文件并重跑导入。审核所见的实际原典、具体段落、对应结论及边界必须写清楚；未核查不等同依据不足，不能用标题匹配代替考证。已核对和有争议请至少给一条可定位来源。旧引用评估必须使用原 URL；新来源只追加到 claims.sources 并保留旧引用身份。关系 forwardLabel 针对 a 页面显示 b；reverseLabel 反之。所有原文锚点须在当前离线《史记》文本中实际存在。
