$html = Get-Content 'c:\project\_ref.html' -Raw -Encoding UTF8
[regex]::Matches($html, '--t396-bgcolor[^;]+') | ForEach-Object { $_.Value } | Sort-Object -Unique | Select-Object -First 15
