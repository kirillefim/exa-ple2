$html = Get-Content 'c:\project\_ref.html' -Raw -Encoding UTF8
[regex]::Matches($html, 'https://static\.tildacdn\.com/[^''"]+\.(jpg|jpeg|png|webp|svg)') | ForEach-Object { $_.Value } | Sort-Object -Unique | Select-Object -First 40
