<#
Mesures du perimetre D (Taches), rejouables a l'identique (avant et apres correction).

Usage, depuis la racine du depot :
  $env:SONAR_READ  = "<jeton utilisateur SonarQube>"
  $env:SONAR_TOKEN = "<jeton d'analyse SonarQube>"      (seulement avec -Scan)
  powershell -ExecutionPolicy Bypass -File .\analyse\mesurer-C.ps1 -Dossier docs\mesures\v1-C -Version v1 -Scan

Perimetre C = tous les fichiers dont le chemin contient "task" (controleur, routes, modele, service, TasksPage, composants tasks).
Pour v0 : lancer le script depuis un dossier qui contient le tag v0-baseline (git worktree), avec -Dossier docs\mesures\v0-C -Version v0-baseline.
Lighthouse n'est pas dans ce script (voir docs\mesures\commandes.md).

Pre-requis : Docker (SonarQube demarre), Node et npm, backend lance sur http://localhost:5000
(pour le scan des routes), gitleaks (facultatif). Chaque etape est independante : un echec n'arrete pas les autres.
#>
param(
  [Parameter(Mandatory = $true)][string]$Dossier,
  [string]$Version = "v1",
  [switch]$Scan,
  [string]$Sonar = "http://localhost:9000",
  [string]$Cle = "qualite-pfe-jira",
  [string]$Api = "http://localhost:5000",
  [string]$Reference = "docs\mesures\v0\scan-routes-sans-token.csv"
)

$ErrorActionPreference = "Continue"
$racine = (Get-Location).Path
New-Item -ItemType Directory -Force $Dossier | Out-Null
$out = (Resolve-Path $Dossier).Path
$utf8 = New-Object System.Text.UTF8Encoding $false
$re = 'meeting|validation'
$resume = New-Object System.Collections.ArrayList

function Etape($nom, [scriptblock]$bloc) {
  Write-Host "== $nom" -ForegroundColor Cyan
  try { & $bloc; Write-Host "OK : $nom" -ForegroundColor Green }
  catch { Write-Host "ECHEC : $nom : $($_.Exception.Message)" -ForegroundColor Red; [void]$resume.Add("ECHEC : $nom") }
  finally { Set-Location $racine }
}

Etape "Date, commit, versions" {
  $hash = (git rev-parse --short HEAD)
  [System.IO.File]::WriteAllText("$out\hash.txt", $hash, $utf8)
  $d = (Get-Date).ToUniversalTime().ToString("yyyy-MM-dd HH:mm") + " UTC"
  [System.IO.File]::WriteAllText("$out\date.txt", ($d + "`r`n" + (node -v) + "`r`n" + (npm -v)), $utf8)
  [void]$resume.Add("Commit mesure : $hash ($d), version $Version")
}

if ($Scan) {
  Etape "Scan SonarQube" {
    if (-not $env:SONAR_TOKEN) { throw "variable SONAR_TOKEN absente" }
    docker compose -f analyse\docker-compose.yml run --rm scanner sonar-scanner "-Dproject.settings=/config/sonar-project.properties" "-Dsonar.projectVersion=$Version"
    if ($LASTEXITCODE -ne 0) { throw "scanner : code $LASTEXITCODE" }
    Start-Sleep -Seconds 25
  }
}

Etape "SonarQube : projet entier" {
  if (-not $env:SONAR_READ) { throw "variable SONAR_READ absente" }
  $m = "ncloc,bugs,vulnerabilities,security_hotspots,code_smells,duplicated_lines_density,complexity,cognitive_complexity,coverage,classes,functions,files,violations,sqale_index,sqale_rating,reliability_rating,security_rating"
  $txt = (curl.exe -s -u "$($env:SONAR_READ):" "$Sonar/api/measures/component?component=$Cle&metricKeys=$m") -join ""
  if ($txt -notmatch '"measures"') { throw "reponse inattendue : $txt" }
  [System.IO.File]::WriteAllText("$out\sonarqube-mesures.json", $txt, $utf8)
  $h = @{}
  foreach ($x in ($txt | ConvertFrom-Json).component.measures) { $h[$x.metric] = $x.value }
  [void]$resume.Add("SonarQube projet : lignes $($h['ncloc']), bugs $($h['bugs']), vulnerabilites $($h['vulnerabilities']), code smells $($h['code_smells']), complexite $($h['complexity']), couverture $($h['coverage']) %")
}

Etape "SonarQube : perimetre D" {
  if (-not $env:SONAR_READ) { throw "variable SONAR_READ absente" }
  $txt = (curl.exe -s -u "$($env:SONAR_READ):" "$Sonar/api/measures/component_tree?component=$Cle&qualifiers=FIL&metricKeys=ncloc,complexity,code_smells,bugs,vulnerabilities&ps=500") -join ""
  if ($txt -notmatch '"components"') { throw "reponse inattendue : $txt" }
  $fichiers = @(($txt | ConvertFrom-Json).components | Where-Object { $_.path -match $re -and $_.path -notmatch '(^|/)tests/' })
  $lignes = @(foreach ($c in $fichiers) {
    $h = @{}
    foreach ($x in $c.measures) { $h[$x.metric] = $x.value }
    [pscustomobject]@{ fichier = $c.path; ncloc = $h['ncloc']; complexity = $h['complexity']; code_smells = $h['code_smells']; bugs = $h['bugs']; vulnerabilities = $h['vulnerabilities'] }
  })
  $lignes | Export-Csv "$out\sonarqube-perimetre-D.csv" -NoTypeInformation -Encoding UTF8
  $s = { param($p) [int](($lignes | ForEach-Object { [int]$_.$p } | Measure-Object -Sum).Sum) }
  [void]$resume.Add("SonarQube perimetre D ($($fichiers.Count) fichiers) : lignes $(& $s 'ncloc'), bugs $(& $s 'bugs'), vulnerabilites $(& $s 'vulnerabilities'), code smells $(& $s 'code_smells'), complexite $(& $s 'complexity')")
}

Etape "SonarQube : bugs et vulnerabilites du perimetre D" {
  if (-not $env:SONAR_READ) { throw "variable SONAR_READ absente" }
  $txt = (curl.exe -s -u "$($env:SONAR_READ):" "$Sonar/api/issues/search?componentKeys=$Cle&types=BUG,VULNERABILITY&resolved=false&ps=500") -join ""
  if ($txt -notmatch '"issues"') { throw "reponse inattendue : $txt" }
  $liste = @(($txt | ConvertFrom-Json).issues | Where-Object { $_.component -match $re -and $_.component -notmatch '(^|/)tests/' } | ForEach-Object {
    [pscustomobject]@{ type = $_.type; gravite = $_.severity; fichier = $_.component.Substring($Cle.Length + 1); ligne = $_.line; regle = $_.rule; message = $_.message }
  })
  if ($liste.Count -eq 0) {
    [System.IO.File]::WriteAllText("$out\sonarqube-bugs-vulns-D.csv", ('"type","gravite","fichier","ligne","regle","message"' + "`r`n"), $utf8)
  } else {
    $liste | Export-Csv "$out\sonarqube-bugs-vulns-D.csv" -NoTypeInformation -Encoding UTF8
  }
  $nb = @($liste | Where-Object { $_.type -eq 'BUG' }).Count
  $nv = @($liste | Where-Object { $_.type -eq 'VULNERABILITY' }).Count
  [void]$resume.Add("Problemes ouverts du perimetre D : $nb bugs, $nv vulnerabilites")
}

Etape "npm audit" {
  foreach ($d in "backend", "frontend") {
    Set-Location (Join-Path $racine $d)
    npm audit --json | Out-File -Encoding utf8 "$out\audit-$d.json"
    npm audit --omit=dev --json | Out-File -Encoding utf8 "$out\audit-$d-prod.json"
    Set-Location $racine
    $tout = (Get-Content "$out\audit-$d.json" -Raw | ConvertFrom-Json).metadata.vulnerabilities
    $prod = (Get-Content "$out\audit-$d-prod.json" -Raw | ConvertFrom-Json).metadata.vulnerabilities
    [void]$resume.Add("npm audit $d : toutes $($tout.total) (critiques $($tout.critical)), production $($prod.total)")
  }
}

Etape "ESLint frontend" {
  Set-Location (Join-Path $racine "frontend")
  npx eslint . -f json -o "$out\eslint-frontend.json"
  Set-Location $racine
  $r = Get-Content "$out\eslint-frontend.json" -Raw | ConvertFrom-Json
  $e = [int](($r | Measure-Object -Property errorCount -Sum).Sum)
  $w = [int](($r | Measure-Object -Property warningCount -Sum).Sum)
  [void]$resume.Add("ESLint frontend (tout le frontend) : $e erreurs, $w avertissements")
  $c = @($r | Where-Object { $_.filePath -match $re })
  $ce = [int](($c | Measure-Object -Property errorCount -Sum).Sum)
  $cw = [int](($c | Measure-Object -Property warningCount -Sum).Sum)
  [void]$resume.Add("ESLint perimetre D ($($c.Count) fichiers) : $ce erreurs, $cw avertissements")
}

Etape "gitleaks (secrets)" {
  if (-not (Get-Command gitleaks -ErrorAction SilentlyContinue)) { throw "gitleaks non installe" }
  gitleaks detect --source . --report-format json --report-path "$out\gitleaks.json" --no-banner
  $j = Get-Content "$out\gitleaks.json" -Raw | ConvertFrom-Json; $n = if ($null -eq $j) { 0 } else { @($j).Count }
  [void]$resume.Add("gitleaks : $n secret(s) detecte(s)")
}

Etape "Scan des routes sans jeton" {
  if (-not (Test-Path $Reference)) { throw "fichier de reference absent : $Reference" }
  $routes = @(Import-Csv $Reference | Where-Object { $_.Chemin -match '^/api/(meetings|validation)' })
  if ($routes.Count -eq 0) { throw "aucune route /api/meetings et /api/validation dans $Reference" }
  $res = @(foreach ($r in $routes) {
    $a = @("-s", "-o", "NUL", "-w", "%{http_code}", "-X", $r.Methode, "-H", "Content-Type: application/json")
    if ($r.Methode -in "POST", "PUT", "PATCH") { $a += @("--data", "{}") }
    $code = & curl.exe @a "$Api$($r.Chemin)"
    [pscustomobject]@{ Methode = $r.Methode; Chemin = $r.Chemin; Statut = $code }
  })
  if (@($res | Where-Object { $_.Statut -ne '000' }).Count -eq 0) { throw "backend injoignable sur $Api" }
  $res | Export-Csv "$out\scan-routes-sans-token-D.csv" -NoTypeInformation -Encoding UTF8
  $cons = $res
  $prot = @($cons | Where-Object { $_.Statut -eq '401' }).Count
  [void]$resume.Add("Routes /api/meetings et /api/validation protegees (refus 401 sans jeton) : $prot sur $($cons.Count)")
}

Etape "Tests et couverture (Jest)" {
  Set-Location (Join-Path $racine "backend")
  $sortie = cmd /c "npm run test:coverage 2>&1" | Out-String
  Set-Location $racine
  [System.IO.File]::WriteAllText("$out\jest-couverture.txt", $sortie, $utf8)
  $t = ($sortie -split "`n" | Where-Object { $_ -match 'Tests:' } | Select-Object -First 1)
  $c = ($sortie -split "`n" | Where-Object { $_ -match 'All files' } | Select-Object -First 1)
  [void]$resume.Add("Jest : $($t.Trim())")
  [void]$resume.Add("Couverture : $($c.Trim())")
  $tk = ($sortie -split "`n" | Where-Object { $_ -match '^\s*task\.js\s*\|' } | Select-Object -First 1)
  if ($tk) { [void]$resume.Add("Couverture controleur task.js : $($tk.Trim())") }
  else { [void]$resume.Add("Couverture controleur task.js : ligne absente du rapport") }
}

[System.IO.File]::WriteAllText("$out\resume.txt", (($resume -join "`r`n") + "`r`n"), $utf8)
Write-Host ""
Write-Host "===== RESUME ($Version) =====" -ForegroundColor Yellow
$resume | ForEach-Object { Write-Host $_ }
Write-Host "Fichiers ecrits dans : $out"

