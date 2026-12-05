# Prépare la base et vérifie le build — journal complet dans scripts\setup-log.txt
$ErrorActionPreference = "Continue"
Set-Location (Split-Path -Parent $PSScriptRoot)
$log = Join-Path $PSScriptRoot "setup-log.txt"
Start-Transcript -Path $log -Force | Out-Null

function Step($title, $cmd) {
  Write-Host ""
  Write-Host "==================== $title ====================" -ForegroundColor Yellow
  cmd /c "$cmd 2>&1"
  $code = $LASTEXITCODE
  Write-Host "---> code de sortie : $code"
  return $code
}

# 0. Arrêter le serveur de dev de CE projet uniquement (il bloque Prisma)
$procs = Get-CimInstance Win32_Process -Filter "name='node.exe'" | Where-Object { $_.CommandLine -like "*nj-global-trade*" }
if ($procs) { $procs | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }; Write-Host "Serveur de dev du projet arrêté ($($procs.Count) processus)." }

$r1 = Step "1/5 Diagnostic + liberation du verrou" "npm run db:check -- --unlock"
$env:PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK = "1"
$r2 = Step "2/5 Migration de la base (applique les migrations en attente)" "npx prisma migrate deploy"
$null = Step "Client Prisma" "npx prisma generate"
$r3 = Step "3/5 Seed (contenu + exemples)" "npm run db:seed:demo"
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
$r4 = Step "4/5 Build de production" "npm run build"
$r5 = Step "5/5 Lint" "npm run lint"

Write-Host ""
Write-Host "==================== RESUME ====================" -ForegroundColor Yellow
Write-Host "db:check=$r1  migrate=$r2  seed=$r3  build=$r4  lint=$r5"
Stop-Transcript | Out-Null
