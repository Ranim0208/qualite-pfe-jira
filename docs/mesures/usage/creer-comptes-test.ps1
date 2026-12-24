# Cree les comptes des tests utilisateurs sur le staging local.
# Un trio etudiant / encadrant / entreprise par participant. P0 = essai pilote.
# Exemple : powershell -ExecutionPolicy Bypass -File creer-comptes-test.ps1 -MotDePasse "un mot de passe de test"
param(
    [Parameter(Mandatory = $true)][string]$MotDePasse,
    [int]$Participants = 5,
    [string]$Api = "http://localhost:5000"
)

$profils = @(
    @{ prefixe = "etudiant";   nom = "Etudiant";   role = "student" },
    @{ prefixe = "encadrant";  nom = "Encadrant";  role = "supervisor" },
    @{ prefixe = "entreprise"; nom = "Entreprise"; role = "company" }
)
$echecs = 0

for ($i = 0; $i -le $Participants; $i++) {
    foreach ($p in $profils) {
        $email = "$($p.prefixe)$i@test.com"
        $corps = @{ name = "$($p.nom) $i"; email = $email; password = $MotDePasse; role = $p.role } | ConvertTo-Json
        try {
            Invoke-RestMethod -Method Post -Uri "$Api/api/auth/signup" -ContentType "application/json" -Body $corps | Out-Null
            Write-Host "Cree   : $email"
        } catch {
            $echecs++
            Write-Host "ECHEC  : $email ($($_.Exception.Message))"
        }
    }
}

Write-Host "Termine : $(($Participants + 1) * 3 - $echecs) comptes crees, $echecs echec(s)."
if ($echecs -gt 0) { exit 1 }
