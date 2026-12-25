"""Points chauds des périmètres C et D (A4) : complexité SonarQube v0 x commits des dépôts d'origine.
Usage, depuis la racine : python analyse/points_chauds_cd.py --backend ../pfe-backend --frontend ../FrontendPFE
"""
import argparse, csv, statistics, subprocess
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parent.parent
SEUIL = 30
SOURCES = {"C": "docs/mesures/v0-C/sonarqube-perimetre-C.csv",
           "D": "docs/mesures/v0/perimetre-D/sonarqube-perimetre-D.csv"}

a = argparse.ArgumentParser()
a.add_argument("--backend", required=True)
a.add_argument("--frontend", required=True)
args = a.parse_args()

lignes = []
for perimetre, source in SOURCES.items():
    for r in csv.DictReader(open(ROOT / source, encoding="utf-8-sig")):
        complexite = int(r["complexity"] or 0)
        if complexite == 0:  # CSS, modèles, routes sans logique
            continue
        cote, chemin = r["fichier"].split("/", 1)
        depot = args.backend if cote == "backend" else args.frontend
        log = subprocess.check_output(
            ["git", "-C", depot, "log", "main", "--follow", "--no-merges", "--format=%h", "--", chemin])
        lignes.append({"perimetre": perimetre, "fichier": r["fichier"],
                       "complexite": complexite, "commits": len(log.split())})

mediane = {p: statistics.median(r["commits"] for r in lignes if r["perimetre"] == p) for p in SOURCES}
chauds = [r for r in lignes if r["complexite"] > SEUIL and r["commits"] > mediane[r["perimetre"]]]

with open(ROOT / "docs/mesures/analyse/points-chauds-cd.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["perimetre", "fichier", "complexite", "commits"])
    w.writeheader()
    w.writerows(sorted(lignes, key=lambda r: (r["perimetre"], -r["complexite"])))

fig, ax = plt.subplots(figsize=(11, 7))
for perimetre, couleur, marque in (("C", "#1f5fbf", "o"), ("D", "#f47230", "s")):
    pts = [r for r in lignes if r["perimetre"] == perimetre]
    ax.scatter([r["commits"] for r in pts], [r["complexite"] for r in pts], s=70, c=couleur,
               marker=marque, edgecolors="white", label=f"Périmètre {perimetre}", zorder=3)
for r in chauds:
    ax.annotate(r["fichier"].rsplit("/", 1)[1], (r["commits"], r["complexite"]),
                textcoords="offset points", xytext=(-8, 6), ha="right", fontsize=9)
ax.axhline(SEUIL, color="#888", linestyle="--", linewidth=1)
ax.axvline(2.5, color="#888", linestyle="--", linewidth=1)
ax.set_xlabel("Commits qui ont modifié le fichier (historique d'origine)")
ax.set_ylabel("Complexité cyclomatique (SonarQube, v0-baseline)")
ax.set_title("Points chauds des périmètres C et D (en haut à droite)", loc="left", fontweight="bold")
ax.spines[["top", "right"]].set_visible(False)
ax.legend(frameon=False)
fig.tight_layout()
fig.savefig(ROOT / "docs/points-chauds-cd.png", dpi=150)

for r in chauds:
    print("Point chaud", r["perimetre"], r["fichier"], r["complexite"], r["commits"])
