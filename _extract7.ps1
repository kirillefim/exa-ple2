$html = Get-Content 'c:\project\_ref.html' -Raw -Encoding UTF8
[regex]::Matches($html, 'color:#([0-9a-fA-F]{6})') | ForEach-Object { $_.Groups[1].Value } | Group-Object | Sort-Object Count -Descending | Select-Object -First 12 Name,Count
