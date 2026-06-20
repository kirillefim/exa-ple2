$html = Get-Content 'c:\project\_ref.html' -Raw -Encoding UTF8
if ($html -match '#rec803236040[^<]+<style>([^<]+)</style>') { $matches[1] -split '}' | Select-String 'button|1727526624360|color' | Select-Object -First 20 }
if ($html -match '1727526624360[^}]+background-color:([^;]+)') { Write-Host "btn bg: $($matches[1])" }
[regex]::Matches($html, '1727526624360[^}]{0,500}') | ForEach-Object { $_.Value.Substring(0, [Math]::Min(400, $_.Value.Length)) }
