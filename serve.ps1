# Локальный HTTP-сервер для статического сайта (без Node/Python)
$Port = 3456
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Prefix = "http://localhost:$Port/"

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($Prefix)

try {
    $listener.Start()
} catch {
    Write-Error "Не удалось запустить на порту $Port. Порт занят или нет прав."
    exit 1
}

Write-Host "Сайт ФасадПроект: $Prefix"
Write-Host "Корневая папка: $Root"
Write-Host "Остановка: Ctrl+C"

$mimes = @{
    '.html' = 'text/html; charset=utf-8'
    '.css'  = 'text/css; charset=utf-8'
    '.js'   = 'application/javascript; charset=utf-8'
    '.json' = 'application/json; charset=utf-8'
    '.png'  = 'image/png'
    '.webp' = 'image/webp'
    '.webp' = 'image/webp'
    '.jpg'  = 'image/jpeg'
    '.jpeg' = 'image/jpeg'
    '.svg'  = 'image/svg+xml; charset=utf-8'
    '.ico'  = 'image/x-icon'
    '.woff2'= 'font/woff2'
}

while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response

    try {
        $path = [Uri]::UnescapeDataString($request.Url.LocalPath)
        if ($path -eq '/') { $path = '/index.html' }

        $filePath = Join-Path $Root ($path.TrimStart('/').Replace('/', [IO.Path]::DirectorySeparatorChar))
        $filePath = [IO.Path]::GetFullPath($filePath)

        if (-not $filePath.StartsWith([IO.Path]::GetFullPath($Root), [StringComparison]::OrdinalIgnoreCase)) {
            $response.StatusCode = 403
            $bytes = [Text.Encoding]::UTF8.GetBytes('403 Forbidden')
        }
        elseif (-not (Test-Path $filePath -PathType Leaf)) {
            $response.StatusCode = 404
            $bytes = [Text.Encoding]::UTF8.GetBytes('404 Not Found')
        }
        else {
            $ext = [IO.Path]::GetExtension($filePath).ToLower()
            $response.ContentType = if ($mimes.ContainsKey($ext)) { $mimes[$ext] } else { 'application/octet-stream' }
            $bytes = [IO.File]::ReadAllBytes($filePath)
            $response.StatusCode = 200
        }

        $response.ContentLength64 = $bytes.Length
        $response.OutputStream.Write($bytes, 0, $bytes.Length)
    }
    catch {
        $response.StatusCode = 500
    }
    finally {
        $response.Close()
    }
}
