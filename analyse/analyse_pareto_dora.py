"""Pareto (A, B, C et D), points chauds (A et B) et indicateurs DORA - etat zero.

Usage (depuis la racine du depot) :
    python analyse/analyse_pareto_dora.py --backend <clone pfe-backend> --frontend <clone FrontendPFE>

Les deux clones sont les depots d'origine (avant le tag v0-baseline) :
    git clone https://github.com/souaryned/pfe-backend
    git clone https://github.com/inesCherif/FrontendPFE

Entrees lues dans ce depot (mesures de l'etat zero, aucune valeur saisie a la main
sauf les lignes marquees MANUEL) :
    docs/mesures/v0-rescan/*.csv          SonarQube (bugs, complexite), perimetres A et B
    docs/mesures/v0-C/*, docs/mesures/v0/perimetre-D/*   SonarQube et ESLint, perimetres C et D
    docs/mesures/v0/eslint-frontend.json  ESLint
    docs/mesures/v0/lighthouse-*.json     Lighthouse (connexion, user stories)
    docs/mesures/v0-rescan/lighthouse-dashboard.report.json
    docs/mesures/v0/scan-routes-sans-token.csv
    tag v0-baseline                        URL de l'API ecrites en dur
Sorties : docs/pareto.png, docs/points-chauds.png, docs/mesures/analyse/*.csv
"""
import argparse
import csv
import json
import statistics
import subprocess
from collections import Counter
from datetime import datetime, timedelta
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
MES = ROOT / "docs" / "mesures"
OUT = MES / "analyse"

# Echelle de gravite commune (alignee sur SonarQube : INFO, MINOR, MAJOR, CRITICAL)
GRAVITE = {"Info": 1, "Mineur": 2, "Majeur": 3, "Critique": 4}
SEUIL_COMPLEXITE = 30  # seuil propose dans docs/contrat-qualite.md

# Couleurs (palette de reference dataviz, mode clair)
BLEU, BLEU_CLAIR, ENCRE, ENCRE2, GRILLE = "#257de0", "#b6d5f8", "#191919", "#666666", "#e7e7e7"
ROUGE = "#dc3c3d"


def lire_csv(path):
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def git(repo, *args):
    return subprocess.run(["git", "-C", str(repo), *args], capture_output=True, text=True,
                          check=True).stdout


# ---------------------------------------------------------------- perimetres
def fichiers_perimetres():
    a = {r["fichier"]: r for r in lire_csv(MES / "v0-rescan/sonarqube-perimetre-A.csv")}
    b = {r["fichier"]: r for r in lire_csv(MES / "v0-rescan/sonarqube-perimetre-B.csv")}
    # TabReports.jsx appartient a B (Rapports), cf. docs/analyse-perimetre-A.md
    a.pop("frontend/src/pages/student/myproject/tabs/TabReports.jsx", None)
    rows = {}
    for perim, d in (("A", a), ("B", b)):
        for f, r in d.items():
            cx = r.get("complexite") or r.get("complexity") or "0"
            rows[f] = {"perimetre": perim, "fichier": f, "ncloc": int(r["ncloc"] or 0),
                       "complexite": int(cx or 0)}
    return rows


def fichiers_perimetres_cd(deja):
    """Perimetres C (Taches) et D (Reunions et validations). Un fichier present dans les deux
    (TaskValidationHistoryModal.jsx) est compte une seule fois, dans C."""
    rows = {}
    for perim, chemin in (("C", MES / "v0-C/sonarqube-perimetre-C.csv"),
                          ("D", MES / "v0/perimetre-D/sonarqube-perimetre-D.csv")):
        for r in lire_csv(chemin):
            f = r["fichier"]
            if f in deja or f in rows:
                continue
            rows[f] = {"perimetre": perim, "fichier": f, "ncloc": int(r["ncloc"] or 0),
                       "complexite": int(r.get("complexity") or 0)}
    return rows


# ---------------------------------------------------------------- Pareto
def pareto(perims):
    causes = []
    bugs = []
    for perim, chemin in (("A", "v0-rescan/sonarqube-bugs-vulns-A.csv"),
                          ("B", "v0-rescan/sonarqube-bugs-vulns-B.csv"),
                          ("C", "v0-C/sonarqube-bugs-vulns-C.csv"),
                          ("D", "v0/perimetre-D/sonarqube-bugs-vulns-D.csv")):
        bugs += lire_csv(MES / chemin)

    n = sum(1 for r in bugs if r["regle"].endswith("S9383"))
    causes.append(("Promesses non attendues\n(SonarQube S9383)", n, "Majeur",
                   "Bug SonarQube MAJOR : erreur asynchrone silencieuse"))

    n = sum(1 for r in bugs if r["type"] == "BUG" and not r["regle"].endswith("S9383"))
    causes.append(("Autres bugs SonarQube\n(CSS dupliqué)", n, "Majeur",
                   "Propriété CSS déclarée deux fois (css:S4656)"))

    n = sum(1 for r in perims.values() if r["complexite"] > SEUIL_COMPLEXITE)
    causes.append((f"Fichiers trop complexes\n(complexité > {SEUIL_COMPLEXITE})", n, "Majeur",
                   "Freine chaque modification, risque de régression"))

    a11y = 0
    for p in ["v0/lighthouse-connexion.report.json", "v0/lighthouse-user-stories.report.json",
              "v0-rescan/lighthouse-dashboard.report.json"]:
        d = json.load(open(MES / p, encoding="utf-8-sig"))
        for ref in d["categories"]["accessibility"]["auditRefs"]:
            s = d["audits"][ref["id"]].get("score")
            if ref["weight"] > 0 and s is not None and s < 1:
                a11y += 1
    causes.append(("Audits d'accessibilité\néchoués (Lighthouse)", a11y, "Majeur",
                   "Bloque une partie des utilisateurs"))

    n_err = n_warn = 0
    for chemin, perimetres in (("v0/eslint-frontend.json", {"A", "B"}),
                               ("v0-C/eslint-frontend.json", {"C"}),
                               ("v0/perimetre-D/eslint-frontend.json", {"D"})):
        for f in json.load(open(MES / chemin, encoding="utf-8-sig")):
            p = "frontend/src/" + f["filePath"].replace("\\", "/").split("/src/", 1)[-1]
            if p in perims and perims[p]["perimetre"] in perimetres:
                for m in f["messages"]:
                    n_err += m["severity"] == 2
                    n_warn += m["severity"] == 1
    causes.append(("Règles ESLint\nnon respectées", n_err + n_warn, None,
                   f"{n_err} erreurs (Mineur) + {n_warn} avertissements (Info)",
                   n_err * GRAVITE["Mineur"] + n_warn * GRAVITE["Info"]))

    # URL de l'API en dur au tag v0-baseline (perimetre B inclut userService.js : Utilisateurs)
    cibles = set(perims) | {"frontend/src/services/userService.js"}
    lignes = git(ROOT, "grep", "-n", "http://localhost:5000", "v0-baseline", "--",
                 "frontend/src").splitlines()
    n = sum(1 for l in lignes
            if l.split(":")[1] in cibles and "VITE_API_URL" not in l)
    causes.append(("URL de l'API\nécrite en dur", n, "Mineur", "Configuration mélangée au code"))

    routes = lire_csv(MES / "v0/scan-routes-sans-token.csv")
    # inscription et connexion sont publiques par conception (statut 400 = validation)
    ouvertes = sum(1 for r in routes if not r["Chemin"].startswith("/api/auth/")
                   and r["Statut"] not in ("401", "403"))
    cors = sum(1 for r in bugs if r["type"] == "VULNERABILITY")
    xss = 1  # MANUEL : preuve docs/mesures/v0/preuve-xss-avant.png
    causes.append(("API exposée (route ouverte,\nCORS *, injection HTML)", ouvertes + cors + xss,
                   "Critique", f"{ouvertes} route ouverte, {cors} CORS, {xss} injection HTML"))

    causes.append(("Aucun test automatisé\n(couverture 0 %)", 1, "Critique",
                   "Constat global unique (docs/mesures/v0/couverture-tests-lecture.md)"))

    rows = []
    for c in causes:
        libelle, freq, grav, note = c[:4]
        poids = c[4] if len(c) > 4 else freq * GRAVITE[grav]
        rows.append({"cause": libelle.replace("\n", " "), "libelle": libelle, "frequence": freq,
                     "gravite": grav or "Mineur/Info", "score_pondere": poids, "detail": note})
    return rows


def tracer_pareto(rows):
    fig, axes = plt.subplots(2, 1, figsize=(12, 10.5))
    for ax, cle, titre in ((axes[0], "frequence", "Par fréquence (nombre d'occurrences)"),
                           (axes[1], "score_pondere", "Par fréquence × gravité (Info 1, Mineur 2, Majeur 3, Critique 4)")):
        data = sorted(rows, key=lambda r: -r[cle])
        total = sum(r[cle] for r in data)
        parts = [100 * r[cle] / total for r in data]
        cumul, s = [], 0
        for p in parts:
            s += p
            cumul.append(s)
        x = range(len(data))
        couleurs = []
        for i, c in enumerate(cumul):
            couleurs.append(BLEU if i == 0 or cumul[i - 1] < 80 else BLEU_CLAIR)
        ax.bar(x, parts, color=couleurs, width=0.62, zorder=2)
        ax.plot(x, cumul, color=ENCRE, linewidth=2, marker="o", markersize=7, zorder=3)
        for i, c in enumerate(cumul):
            ax.text(i, c + 4, f"{c:.0f} %", fontsize=9, color=ENCRE2, ha="center")
        ax.axhline(80, color=ROUGE, linewidth=1.3, linestyle="--", zorder=1, alpha=1)
        ax.text(len(data) - 0.5, 81.5, "80 %", color=ROUGE, fontsize=9, ha="right")
        ax.set_xticks(list(x))
        ax.set_xticklabels([f"{r['libelle']}\n{r[cle]}" for r in data], fontsize=7.6)
        ax.set_ylim(0, 112)
        ax.set_yticks(range(0, 101, 20))
        ax.set_yticklabels([f"{v} %" for v in range(0, 101, 20)], color=ENCRE2)
        ax.yaxis.grid(True, color=GRILLE, zorder=0)
        for sp in ("top", "right", "left"):
            ax.spines[sp].set_visible(False)
        ax.spines["bottom"].set_color("#c2c2c2")
        ax.set_title(titre, loc="left", fontsize=11, color=ENCRE2)
        ax.text(0, -0.30, f"Barres : part de chaque cause (valeur sous le libellé, total {total}). "
                "Ligne : part cumulée. Bleu foncé : causes qui font 80 % du total.",
                transform=ax.transAxes, fontsize=8.5, color=ENCRE2)
    fig.suptitle("Pareto des défauts des périmètres A, B, C et D (état zéro, tag v0-baseline)",
                 x=0.06, ha="left", fontsize=15, fontweight="bold", color=ENCRE)
    fig.tight_layout(rect=(0, 0, 1, 0.96), h_pad=3)
    fig.savefig(ROOT / "docs/pareto.png", dpi=150)


# ---------------------------------------------------------------- points chauds
def chemin_origine(f, backend, frontend):
    if f.startswith("backend/"):
        return backend, f[len("backend/"):]
    return frontend, f[len("frontend/"):]


def points_chauds(perims, backend, frontend):
    rows = []
    for f, r in perims.items():
        if r["complexite"] == 0:  # CSS, modeles, routes sans logique
            continue
        repo, p = chemin_origine(f, backend, frontend)
        log = git(repo, "log", "main", "--follow", "--no-merges", "--format=%h", "--", p)
        r = dict(r, commits=len(log.split()))
        rows.append(r)
    med = statistics.median(r["commits"] for r in rows)
    for r in rows:
        chaud = r["complexite"] > SEUIL_COMPLEXITE and r["commits"] > med
        r["quadrant"] = ("Point chaud" if chaud else
                         "Complexe mais stable" if r["complexite"] > SEUIL_COMPLEXITE else
                         "Souvent modifié, simple" if r["commits"] > med else "Sain")
    rows.sort(key=lambda r: (-(r["quadrant"] == "Point chaud"), -r["complexite"] * r["commits"]))
    return rows, med


# decalages d'etiquettes pour les points qui se superposent
DECALAGES = {"sprint.js": (7, -13), "Reportgenerator.js": (7, 4), "AuthPage.jsx": (7, 5),
             "userStory.js": (7, -13)}


def tracer_points_chauds(rows, med):
    fig, ax = plt.subplots(figsize=(11, 7))
    for perim, couleur, marque in (("A", BLEU, "o"), ("B", "#f47230", "s")):
        pts = [r for r in rows if r["perimetre"] == perim]
        ax.scatter([r["commits"] for r in pts], [r["complexite"] for r in pts], s=70, c=couleur,
                   marker=marque, edgecolors="white", linewidths=2, zorder=3,
                   label=f"Périmètre {perim}")
    ax.axhline(SEUIL_COMPLEXITE, color=ENCRE2, linestyle="--", linewidth=1)
    ax.axvline(med + 0.5, color=ENCRE2, linestyle="--", linewidth=1)
    ymax = max(r["complexite"] for r in rows) * 1.15
    xmax = max(r["commits"] for r in rows) + 1.5
    ax.fill_between([med + 0.5, xmax], SEUIL_COMPLEXITE, ymax, color="#fde3e3", zorder=0)
    ax.text(med + 0.6, 2, f"médiane = {med:g} commits", color=ENCRE2, fontsize=8.5)
    ax.text(xmax - 0.1, SEUIL_COMPLEXITE + 1.5, f"seuil du contrat : {SEUIL_COMPLEXITE}",
            color=ENCRE2, fontsize=8.5, ha="right")
    ax.text(xmax - 0.1, ymax * 0.97, "POINTS CHAUDS\ncomplexe ET souvent modifié", ha="right",
            va="top", color=ROUGE, fontsize=10, fontweight="bold")
    ax.text(0.1, ymax * 0.97, "Complexe mais stable\n(peut attendre)", va="top", color=ENCRE2, fontsize=9)
    for r in rows:
        if r["complexite"] > SEUIL_COMPLEXITE or r["commits"] >= med + 2:
            nom = r["fichier"].split("/")[-1]
            ax.annotate(nom, (r["commits"], r["complexite"]), xytext=DECALAGES.get(nom, (7, 4)),
                        textcoords="offset points", fontsize=8.5, color=ENCRE)
    ax.set_xlim(0, xmax)
    ax.set_ylim(0, ymax)
    ax.set_xlabel("Nombre de commits qui ont modifié le fichier (historique d'origine, git log --follow)",
                  color=ENCRE2)
    ax.set_ylabel("Complexité cyclomatique (SonarQube, v0)", color=ENCRE2)
    ax.grid(True, color=GRILLE, zorder=0)
    for sp in ("top", "right"):
        ax.spines[sp].set_visible(False)
    ax.legend(frameon=False, loc="center right")
    ax.set_title("Points chauds des périmètres A et B : complexité × fréquence de modification",
                 loc="left", fontsize=13, fontweight="bold", color=ENCRE)
    fig.tight_layout()
    fig.savefig(ROOT / "docs/points-chauds.png", dpi=150)


# ---------------------------------------------------------------- DORA
ALIAS = {"medmehdibt12": "Mahdi", "Ranim0208": "Ranim Ben Cheikh", "maycem12": "maycem",
         "mouadh2001": "mouadh", "Soua Ryned": "Ryned Soua", "Khouloudhamadi": "khouloudhamadi"}
CORRECTIF = ("fix", "correct", "corrig", "resolve conflict", "fixproblem", "delete .env")


def commits(repo, *rev):
    sortie = git(repo, "log", *rev, "--format=%x1e%H|%P|%aI|%cI|%an|%s", "--name-only")
    res = []
    for bloc in sortie.split("\x1e")[1:]:
        lignes = bloc.strip().splitlines()
        h, p, ad, cd, an, s = lignes[0].split("|", 5)
        res.append({"h": h, "parents": p.split(), "auteur_date": datetime.fromisoformat(ad),
                    "date": datetime.fromisoformat(cd), "auteur": ALIAS.get(an, an), "sujet": s,
                    "fichiers": set(l for l in lignes[1:] if l)})
    return res


def dora(repo, nom, fenetre_h=48, branche="main"):
    tous = commits(repo, branche)
    simples = [c for c in tous if len(c["parents"]) < 2]
    prs = [c for c in commits(repo, branche, "--first-parent", "--merges")
           if c["sujet"].startswith("Merge pull request")]
    delais, attente, auto = [], [], 0
    livraisons = []
    for m in prs:
        m1, m2 = m["parents"]
        inclus = commits(repo, f"{m1}..{m2}", "--no-merges")
        if not inclus:
            continue
        m["fichiers_pr"] = set(git(repo, "diff", "--name-only", m1, m["h"]).split())
        m["inclus"] = {c["h"] for c in inclus}
        livraisons.append(m)
        for c in inclus:
            delais.append((m["date"] - c["auteur_date"]).total_seconds() / 3600)
        dernier = max(c["auteur_date"] for c in inclus)
        attente.append((m["date"] - dernier).total_seconds() / 60)
        auto += m["auteur"] in {c["auteur"] for c in inclus}
    # Livraison problematique : un commit correctif posterieur (fenetre_h heures max, 48 par defaut) modifie ses fichiers.
    # Chaque correctif est attribue a UNE seule livraison : la plus recente avant lui.
    echecs = {}
    for c in simples:
        if not any(k in c["sujet"].lower() for k in CORRECTIF):
            continue
        avant = [m for m in livraisons if m["date"] < c["date"] <= m["date"] + timedelta(hours=fenetre_h)
                 and c["h"] not in m["inclus"] and c["fichiers"] & m["fichiers_pr"]]
        if avant:
            m = max(avant, key=lambda m: m["date"])
            if m["h"] not in echecs or c["date"] < echecs[m["h"]][1]["date"]:
                echecs[m["h"]] = (m, c)
    echecs = sorted(echecs.values(), key=lambda e: e[0]["date"])
    retablissements = [(c["date"] - m["date"]).total_seconds() / 3600 for m, c in echecs]
    dates = [c["date"] for c in tous]
    return {
        "depot": nom, "debut": min(dates).date().isoformat(), "fin": max(dates).date().isoformat(),
        "jours": (max(dates) - min(dates)).days, "commits": len(simples), "pr_fusionnees": len(livraisons),
        "tags": len(git(repo, "tag").split()),
        "pipeline_ci": bool(git(repo, "log", branche, "--format=%h", "--", ".github", ".gitlab-ci.yml").strip()),
        "dockerfile": bool(git(repo, "log", branche, "--format=%h", "--", "Dockerfile").strip()),
        "delai_median_h": round(statistics.median(delais), 1),
        "attente_fusion_median_min": round(statistics.median(attente), 1),
        "pr_fusionnees_par_leur_auteur": auto,
        "livraisons_problematiques": len(echecs),
        "taux_echec_pct": round(100 * len(echecs) / len(livraisons), 1),
        "delai_max_h": round(max(delais), 1),
        "retablissement_median_h": round(statistics.median(retablissements), 1) if retablissements else None,
        "echecs": [f"{m['sujet']} ({m['date']:%Y-%m-%d %H:%M}) -> {c['h'][:7]} \"{c['sujet']}\" "
                   f"({c['date']:%Y-%m-%d %H:%M})" for m, c in echecs],
    }


def intervalle_wilson(k, n, z=1.96):
    """Intervalle de confiance a 95 % d'une proportion (methode de Wilson), en pourcentage entier."""
    p = k / n
    d = 1 + z * z / n
    c = p + z * z / (2 * n)
    r = z * (p * (1 - p) / n + z * z / (4 * n * n)) ** 0.5
    return [round(100 * (c - r) / d), round(100 * (c + r) / d)]


def ecrire_csv(path, rows, champs):
    with open(path, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=champs, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--backend", required=True, type=Path)
    ap.add_argument("--frontend", required=True, type=Path)
    a = ap.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)

    perims_ab = fichiers_perimetres()
    perims = {**perims_ab, **fichiers_perimetres_cd(perims_ab)}
    p = pareto(perims)
    tracer_pareto(p)
    ecrire_csv(OUT / "pareto.csv", sorted(p, key=lambda r: -r["frequence"]),
               ["cause", "frequence", "gravite", "score_pondere", "detail"])

    pc, med = points_chauds(perims_ab, a.backend, a.frontend)
    tracer_points_chauds(pc, med)
    ecrire_csv(OUT / "points-chauds.csv", pc,
               ["perimetre", "fichier", "ncloc", "complexite", "commits", "quadrant"])

    d = [dora(a.backend, "pfe-backend"), dora(a.frontend, "FrontendPFE")]
    for r_ in d:
        r_["intervalle_95_taux_echec_pct"] = intervalle_wilson(r_["livraisons_problematiques"], r_["pr_fusionnees"])
    total = {"livraisons_problematiques": sum(r_["livraisons_problematiques"] for r_ in d),
             "pr_fusionnees": sum(r_["pr_fusionnees"] for r_ in d)}
    total["taux_echec_pct"] = round(100 * total["livraisons_problematiques"] / total["pr_fusionnees"], 1)
    total["intervalle_95_taux_echec_pct"] = intervalle_wilson(total["livraisons_problematiques"], total["pr_fusionnees"])
    # Sensibilite au choix de la fenetre de 48 h
    sens = {}
    for h in (24, 48, 72):
        r2 = [dora(a.backend, "pfe-backend", h), dora(a.frontend, "FrontendPFE", h)]
        sens[f"{h} h"] = {"backend": r2[0]["livraisons_problematiques"], "frontend": r2[1]["livraisons_problematiques"],
                          "total": r2[0]["livraisons_problematiques"] + r2[1]["livraisons_problematiques"]}
    d = {"depots": d, "total": total, "sensibilite_fenetre": sens}
    (OUT / "dora.json").write_text(json.dumps(d, indent=2, ensure_ascii=False), encoding="utf-8")

    print(json.dumps({"pareto": p, "mediane_commits": med, "points_chauds": pc[:14], "dora": d},
                     indent=1, ensure_ascii=False, default=str))


if __name__ == "__main__":
    main()
