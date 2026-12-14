# GoatCounter diagnostics with retries (one-off, ASCII only)
$base = "https://jair0824.github.io"
$v = Get-Date -Format FileTime
$idx = $null
for ($i = 1; $i -le 4; $i++) {
  try {
    $idx = (Invoke-WebRequest -Uri "$base/?v=$v$i" -UseBasicParsing -TimeoutSec 40).Content
    break
  } catch {
    Write-Host "attempt $i failed"
    Start-Sleep -Seconds 3
  }
}
if (-not $idx) { Write-Host "all attempts failed - network"; exit 1 }

Write-Host "=== script tag ==="
$m = [regex]::Match($idx, '<script[^>]*goatcounter[^>]*>')
if ($m.Success) { $m.Value } else { Write-Host "NOT FOUND" }

Write-Host "=== CSP ==="
$c = [regex]::Match($idx, 'Content-Security-Policy" content="([^"]+)"')
if ($c.Success) { $c.Groups[1].Value } else { Write-Host "NOT FOUND" }

Write-Host "=== count.js reachability ==="
try { $r = Invoke-WebRequest -Uri "https://gc.zgo.at/count.js" -Method Head -UseBasicParsing -TimeoutSec 20; "gc.zgo.at/count.js: HTTP $($r.StatusCode)" } catch { "gc.zgo.at/count.js: $($_.Exception.Message.Split("`n")[0])" }

Write-Host "=== ping endpoint (user subdomain) ==="
try { $r2 = Invoke-WebRequest -Uri "https://garry.gc.zgo.at/count?test=1" -UseBasicParsing -TimeoutSec 20; "garry.gc.zgo.at/count: HTTP $($r2.StatusCode)" } catch { "garry.gc.zgo.at/count: $($_.Exception.Message.Split("`n")[0])" }
