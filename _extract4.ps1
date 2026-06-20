$html = Get-Content 'c:\project\_ref.html' -Raw -Encoding UTF8
$urls = [regex]::Matches($html, 'https://static\.tildacdn\.com/[^''"\s>]+\.(jpg|jpeg|png|webp)') | ForEach-Object { $_.Value } | Sort-Object -Unique
$urls | Out-File 'c:\project\_urls.txt' -Encoding UTF8
Write-Host ($urls.Count)
