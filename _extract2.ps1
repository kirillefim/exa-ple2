$html = Get-Content 'c:\project\_ref.html' -Raw -Encoding UTF8
Write-Host '=== PORTFOLIO IMAGES (807850710) ==='
if ($html -match '807850710') {
  $start = $html.IndexOf('807850710')
  $chunk = $html.Substring($start, [Math]::Min(80000, $html.Length - $start))
  [regex]::Matches($chunk, "src='(https://static\.tildacdn\.com/[^']+)'") | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
}
Write-Host '=== HERO BG ==='
[regex]::Matches($html, "data-original='(https://static\.tildacdn\.com/[^']+)'") | Select-Object -First 5 | ForEach-Object { $_.Groups[1].Value }
Write-Host '=== BUTTON COLORS ==='
[regex]::Matches($html, 'tn-atom__button[^}]*background-color:#([0-9a-fA-F]+)') | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
Write-Host '=== LOGO ==='
[regex]::Matches($html, "src='(https://static\.tildacdn\.com/tild3162-3635[^']+)'") | ForEach-Object { $_.Groups[1].Value }
