param(
  [string]$EpubPath = 'F:\BaiduNetdiskDownload\白话史记（上中下）  白话全译本  (汉)司马迁.epub',
  [string]$ClassicalPath = 'F:\BaiduNetdiskDownload\01史记.txt',
  [string]$OutputDirectory = 'G:\history_app\src\data'
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem

if (-not (Test-Path -LiteralPath $EpubPath)) { throw "找不到 EPUB：$EpubPath" }
if (-not (Test-Path -LiteralPath $ClassicalPath)) { throw "找不到古文 TXT：$ClassicalPath" }
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null

function Write-Utf8Json($Path, $Value) {
  $json = ConvertTo-Json -InputObject $Value -Depth 12 -Compress
  [System.IO.File]::WriteAllText($Path, $json, [System.Text.UTF8Encoding]::new($false))
}

$zip = [System.IO.Compression.ZipFile]::OpenRead($EpubPath)
try {
  $chapterEntries = @($zip.Entries | Where-Object { $_.FullName -match '^text/part\d{4}\.html$' } | Where-Object { [int]($_.Name -replace '\D','') -ge 3 } | Sort-Object { [int]($_.Name -replace '\D','') })
  if ($chapterEntries.Count -ne 130) { throw "预期 EPUB 有 130 篇，实际找到 $($chapterEntries.Count) 篇。" }

  $book = [System.Collections.Generic.List[object]]::new()
  for ($i = 0; $i -lt $chapterEntries.Count; $i++) {
    $entry = $chapterEntries[$i]
    $stream = $entry.Open()
    try {
      $document = [xml]::new()
      $document.XmlResolver = $null
      $document.Load($stream)
    } finally { $stream.Dispose() }

    $headingNode = $document.SelectSingleNode('//*[local-name()="h1"]')
    if (-not $headingNode) { throw "篇目缺少 h1 标题：$($entry.FullName)" }
    $sourceHeading = [System.Net.WebUtility]::HtmlDecode($headingNode.InnerText).Trim()
    $sourceHeading = $sourceHeading -replace '\s+', ' '
    $titleWithOrdinal = $sourceHeading -replace '^白话史记卷[^ ]+\s*', ''
    if ($titleWithOrdinal -eq $sourceHeading) { $titleWithOrdinal = $sourceHeading -replace '^白话史记卷[^　]+　*', '' }
    $title = $titleWithOrdinal -replace '第[一二三四五六七八九十百零]+$', ''

    $paragraphs = [System.Collections.Generic.List[string]]::new()
    foreach ($node in $document.SelectNodes('//*[local-name()="body"]//*[local-name()="p"]')) {
      $paragraph = [System.Net.WebUtility]::HtmlDecode($node.InnerText).Trim()
      if ($paragraph) { $paragraphs.Add($paragraph) }
    }
    if ($paragraphs.Count -eq 0) { throw "篇目没有正文段落：$($entry.FullName)" }

    $number = $i + 1
    $corrections = [System.Collections.Generic.List[string]]::new()
    if ($number -eq 7) {
      for ($p = 0; $p -lt $paragraphs.Count; $p++) {
        if ($paragraphs[$p].Contains('项燕，就是被秦国将军王离所杀害')) {
          $paragraphs[$p] = $paragraphs[$p].Replace('项燕，就是被秦国将军王离所杀害', '项燕，就是被秦国将军王翦所杀害')
          $corrections.Add('据《项羽本纪》点校本核正“王离”为“王翦”。')
        }
        $damagedMei = '梅' + [char]0xE140
        if ($paragraphs[$p].Contains($damagedMei)) {
          $paragraphs[$p] = $paragraphs[$p].Replace($damagedMei, '梅鋗')
          $corrections.Add('据点校本核正人名“梅”后的缺字为“鋗”。')
        }
        if ($paragraphs[$p].Contains('偲水、泗水')) {
          $paragraphs[$p] = $paragraphs[$p].Replace('偲水、泗水', '谷水、泗水')
          $corrections.Add('据《项羽本纪》点校本核正“偲水”为“谷水”。')
        }
      }
    }
    if ($number -eq 55) {
      for ($p = 0; $p -lt $paragraphs.Count; $p++) {
        if ($paragraphs[$p].Contains('矨王')) {
          $paragraphs[$p] = $paragraphs[$p].Replace('矨王', '厘王')
          $corrections.Add('据《留侯世家》点校本核正“矨王”为“厘王”（釐王）。')
        }
        if ($paragraphs[$p].Contains('偲城山')) {
          $paragraphs[$p] = $paragraphs[$p].Replace('偲城山', '谷城山')
          $corrections.Add('据《留侯世家》点校本核正“偲城山”为“谷城山”。')
        }
        if ($paragraphs[$p].Contains('J关')) {
          $paragraphs[$p] = $paragraphs[$p].Replace('J关', '峣关')
          $corrections.Add('据《留侯世家》点校本核正“J关”为“峣关”。')
        }
      }
    }
    if ($number -eq 8) {
      for ($p = 0; $p -lt $paragraphs.Count; $p++) {
        $damagedMei = '梅' + [char]0xE140
        if ($paragraphs[$p].Contains($damagedMei)) {
          $paragraphs[$p] = $paragraphs[$p].Replace($damagedMei, '梅鋗')
          $corrections.Add('据点校本核正人名“梅”后的缺字为“鋗”。')
        }
        if ($paragraphs[$p].Contains('魏安矨王')) {
          $paragraphs[$p] = $paragraphs[$p].Replace('魏安矨王', '魏安厘王')
          $corrections.Add('据《高祖本纪》点校本核正“魏安矨王”为“魏安厘王”（魏安釐王）。')
        }
      }
    }
    $corrections = @($corrections | Select-Object -Unique)
    $category = if ($number -le 12) { '本纪' } elseif ($number -le 22) { '表' } elseif ($number -le 30) { '书' } elseif ($number -le 60) { '世家' } else { '列传' }
    $book.Add([ordered]@{
      number = $number.ToString('000')
      volume = $number
      category = $category
      title = $title
      sourceHeading = $sourceHeading
      paragraphs = @($paragraphs)
      importCorrections = @($corrections)
    })
  }
} finally { $zip.Dispose() }

$classicalEncoding = [System.Text.Encoding]::GetEncoding(54936)
$classicalText = [System.IO.File]::ReadAllText($ClassicalPath, $classicalEncoding)
$headerMatches = [regex]::Matches($classicalText, '(?m)^\s*●卷(?<volume>[^·\r\n]+)·(?<title>[^\r\n]+)')
if ($headerMatches.Count -ne 130) { throw "古文 TXT 预期有 130 个卷标题，实际找到 $($headerMatches.Count) 个。" }

$classicalChapters = [System.Collections.Generic.List[object]]::new()
for ($i = 0; $i -lt $headerMatches.Count; $i++) {
  $match = $headerMatches[$i]
  $start = $match.Index
  $end = if ($i + 1 -lt $headerMatches.Count) { $headerMatches[$i + 1].Index } else { $classicalText.Length }
  $section = $classicalText.Substring($start, $end - $start)
  $privateUseCount = ([regex]::Matches($section, '[\uE000-\uF8FF]')).Count
  $number = $i + 1
  $title = $match.Groups['title'].Value.Trim()
  $classicalChapters.Add([ordered]@{
    number = $number.ToString('000')
    volume = $number
    title = $title
    privateUseGlyphCount = $privateUseCount
    status = '待校'
  })
}
$privateUseMatches = [regex]::Matches($classicalText, '[\uE000-\uF8FF]')
$uniquePrivateUseCount = @($privateUseMatches | ForEach-Object { $_.Value } | Sort-Object -Unique).Count
$bracePlaceholderCount = ([regex]::Matches($classicalText, '\{[^}\r\n]{1,12}\}')).Count
$audit = [ordered]@{
  sourceFileName = [System.IO.Path]::GetFileName($ClassicalPath)
  detectedEncoding = 'GB18030'
  editionInformationPresent = $false
  chapterCount = $headerMatches.Count
  privateUseGlyphCount = $privateUseMatches.Count
  uniquePrivateUseGlyphCount = $uniquePrivateUseCount
  bracePlaceholderCount = $bracePlaceholderCount
  suitableAsUnreviewedOriginalText = $false
  note = '篇目结构完整，但正文包含私用区字形及疑似 OCR 占位符；未校章节不得作为准确原文展示。'
  chapters = @($classicalChapters)
}

$whiteAuditChapters = [System.Collections.Generic.List[object]]::new()
$whitePrivateUseTotal = 0
$whiteLatinTotal = 0
$whiteSuspiciousTotal = 0
foreach ($chapter in $book) {
  $section = $chapter.paragraphs -join "`n"
  $puaCount = ([regex]::Matches($section, '[\uE000-\uF8FF]')).Count
  $latinCount = ([regex]::Matches($section, '[A-Za-z]')).Count
  $knownSuspiciousCount = ([regex]::Matches($section, '[矨偲]')).Count
  $whitePrivateUseTotal += $puaCount
  $whiteLatinTotal += $latinCount
  $whiteSuspiciousTotal += $knownSuspiciousCount
  $whiteAuditChapters.Add([ordered]@{
    number = $chapter.number
    title = $chapter.title
    privateUseGlyphCount = $puaCount
    latinSubstitutionCount = $latinCount
    suspiciousGlyphCount = $knownSuspiciousCount
    importCorrections = @($chapter.importCorrections)
  })
}
$whiteAudit = [ordered]@{
  sourceFileName = [System.IO.Path]::GetFileName($EpubPath)
  title = '白话史记'
  publisher = '岳麓书社'
  publicationDate = '2014-11'
  translators = '杨燕起、陈焕良等'
  isbn = '978-7-5538-0292-3'
  chapterCount = $book.Count
  privateUseGlyphCount = $whitePrivateUseTotal
  latinSubstitutionCount = $whiteLatinTotal
  suspiciousGlyphCount = $whiteSuspiciousTotal
  statement = '本 EPUB 是全书白话译文电子文本；抽查发现 OCR/字形映射错误。已修正有可靠依据的少数字词，其余异常仍需人工校对。译文不是逐句与古文对齐。'
  chapters = @($whiteAuditChapters)
}

Write-Utf8Json (Join-Path $OutputDirectory 'white-shiji.json') @($book)
Write-Utf8Json (Join-Path $OutputDirectory 'classical-audit.json') $audit
Write-Utf8Json (Join-Path $OutputDirectory 'white-audit.json') $whiteAudit
Write-Output "白话篇目：$($book.Count)；古文卷目：$($headerMatches.Count)；古文私用区字形：$($privateUseMatches.Count)（$uniquePrivateUseCount 种）；白话私用区字形：$($whiteAudit.privateUseGlyphCount)；拉丁字母替字：$($whiteAudit.latinSubstitutionCount)；花括号占位：$bracePlaceholderCount。"
