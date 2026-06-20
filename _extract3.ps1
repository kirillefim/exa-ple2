$html = Get-Content 'c:\project\_ref.html' -Raw -Encoding UTF8
$idx = $html.IndexOf('807850710')
$chunk = $html.Substring($idx, 120000)
[regex]::Matches($chunk, "img class='tn-atom__img[^']*' src='([^']+)'") | ForEach-Object { $_.Groups[1].Value }
Write-Host '---'
[regex]::Matches($chunk, "data-original='([^']+\.(jpg|jpeg|png|webp))'") | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique
