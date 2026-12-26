# Chronometre des tests utilisateurs : une personne a la fois, sur le staging.
# Les durees viennent du chronometre et les heures sont gardees dans journal-essais.csv.
# Exemple : powershell -ExecutionPolicy Bypass -File docs\mesures\usage\chrono.ps1 -Participant P3 -Compte 6
param(
    [Parameter(Mandatory = $true)][ValidatePattern('^P[1-9]$')][string]$Participant,
    [Parameter(Mandatory = $true)][int]$Compte
)

$utf8 = New-Object System.Text.UTF8Encoding $true
$grille = Join-Path $PSScriptRoot "grille.csv"
$satisfaction = Join-Path $PSScriptRoot "satisfaction.csv"
$journal = Join-Path $PSScriptRoot "journal-essais.csv"

$scenarios = @(
    @{ nom = "1 Connexion"; consigne = "Connectez-vous avec le compte étudiant qui est sur la feuille."; fin = "la page étudiant s'affiche" },
    @{ nom = "2 Création d'un projet"; consigne = "Créez votre projet de fin d'études, appelé Suivi de PFE. Votre encadrant est Encadrant $Compte et votre entreprise est Entreprise $Compte."; fin = "la page du projet s'affiche" },
    @{ nom = "3 Création d'une tâche"; consigne = "Ajoutez une tâche appelée Maquette."; fin = "la tâche apparaît dans la liste" },
    @{ nom = "4 Changement de statut"; consigne = "La tâche Maquette est finie. Indiquez-le dans l'application."; fin = "la tâche est au statut Done" },
    @{ nom = "5 Dépôt d'un rapport"; consigne = "Déposez le rapport PDF qui est sur le bureau."; fin = "le message de dépôt réussi s'affiche" },
    @{ nom = "6 Planification d'une réunion"; consigne = "Planifiez une réunion le lundi 28 décembre à 10 h. Sujet : avancement."; fin = "la réunion apparaît dans la liste" },
    @{ nom = "7 Validation d'une tâche"; consigne = "Vous êtes maintenant l'encadrant. Validez la tâche Maquette."; fin = "le message de validation réussie s'affiche" }
)

function OuiNon($question) {
    do { $r = (Read-Host "$question (o/n)").Trim().ToLower() } until ($r -eq "o" -or $r -eq "n")
    if ($r -eq "o") { "oui" } else { "non" }
}
function Note($question) {
    do { $r = (Read-Host "$question (1 a 5)").Trim() } until ($r -match '^[1-5]$')
    $r
}
function Texte($question) { (Read-Host $question).Trim().Replace(";", ",") }
function Ecrire($fichier, $debut, $ligne) {
    $lignes = [IO.File]::ReadAllLines($fichier)
    $trouve = $false
    for ($i = 0; $i -lt $lignes.Count; $i++) {
        if ($lignes[$i].StartsWith($debut)) { $lignes[$i] = $ligne; $trouve = $true }
    }
    if (-not $trouve) { $lignes += $ligne }
    [IO.File]::WriteAllLines($fichier, $lignes, $utf8)
}

if (-not (Test-Path $journal)) {
    [IO.File]::WriteAllText($journal, "participant;compte;scenario;debut;fin;duree (s)`r`n", $utf8)
}

foreach ($s in $scenarios) {
    Write-Host ""
    if ($s.nom.StartsWith("3")) {
        Write-Host "PREPARATION, non chronométrée : créer « Sprint 1 », puis la user story « Connexion », et l'ouvrir." -ForegroundColor Yellow
        Read-Host "Entrée quand la page des tâches est ouverte" | Out-Null
    }
    if ($s.nom.StartsWith("7")) {
        Write-Host "PREPARATION, non chronométrée : déconnecter le participant et le connecter en encadrant$Compte@test.com." -ForegroundColor Yellow
        Read-Host "Entrée quand la page encadrant est ouverte" | Out-Null
    }
    Write-Host "== $Participant, $($s.nom)" -ForegroundColor Cyan
    Write-Host "A LIRE : « $($s.consigne) »"
    Read-Host "Entrée dès que la consigne est lue : le chronomètre démarre" | Out-Null
    $debut = Get-Date
    Read-Host "Entrée quand $($s.fin), ou en cas d'abandon" | Out-Null
    $fin = Get-Date
    $duree = [int][Math]::Round(($fin - $debut).TotalSeconds)
    Write-Host "Durée : $duree s"
    $reussi = OuiNon "Réussi sans aide ?"
    if ($duree -gt 300) { $reussi = "non"; Write-Host "Plus de 5 minutes : scénario échoué, selon le protocole." }
    $bloquante = OuiNon "Erreur bloquante ?"
    $remarque = Texte "Remarque (Entrée si rien)"
    Ecrire $grille "$Participant;$($s.nom);" "$Participant;$($s.nom);$reussi;$duree;$bloquante;$remarque"
    [IO.File]::AppendAllText($journal, "$Participant;etudiant$Compte;$($s.nom);$($debut.ToString('yyyy-MM-dd HH:mm:ss'));$($fin.ToString('yyyy-MM-dd HH:mm:ss'));$duree`r`n", $utf8)
}

Write-Host ""
Write-Host "QUESTIONNAIRE : le participant prend le clavier et répond lui-même." -ForegroundColor Yellow
$n1 = Note "L'application est facile à utiliser"
$n2 = Note "Les informations et les messages sont clairs"
$n3 = Note "Je suis globalement satisfait de l'application"
$c = Texte "Qu'est-ce qui vous a le plus gêné ?"
Ecrire $satisfaction "$Participant;" "$Participant;$n1;$n2;$n3;$c"
Write-Host "Terminé : résultats de $Participant enregistrés." -ForegroundColor Green
