"""DORA v1 (K7) : memes definitions que docs/dora.md, appliquees a l'historique de CE depot.

Usage : python analyse/dora_v1.py --depot . [--branche origin/develop] [--main origin/main]
Ecrit docs/mesures/analyse/dora-v1.json et affiche le resultat.
"""
import argparse, json, statistics, sys
from datetime import timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import analyse_pareto_dora as a  # memes fonctions que le DORA v0

OUT = Path(__file__).resolve().parent.parent / "docs" / "mesures" / "analyse"


def premier_commit(repo, ref, motif, *chemins):
    """Date du premier commit de `ref` qui ajoute `motif` dans `chemins` (None si absent)."""
    sortie = a.git(repo, "log", ref, "--reverse", "--format=%H|%cI", "-S" + motif, "--", *chemins).strip()
    if not sortie:
        return None
    h, d = sortie.splitlines()[0].split("|")
    return {"commit": h[:7], "date": d}


def wilson(k, n, z=1.96):
    if n == 0:
        return (0.0, 0.0)
    p = k / n
    d = 1 + z * z / n
    c = (p + z * z / (2 * n)) / d
    m = z * ((p * (1 - p) / n + z * z / (4 * n * n)) ** 0.5) / d
    return (round(100 * (c - m)), round(100 * (c + m)))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--depot", required=True, type=Path)
    ap.add_argument("--branche", default="origin/develop")
    ap.add_argument("--main", default="origin/main")
    g = ap.parse_args()

    res = a.dora(g.depot, "qualite-pfe-jira", 48, g.branche)
    n, k = res["pr_fusionnees"], res["livraisons_problematiques"]
    res["taux_echec_ic95_pct"] = wilson(k, n)
    sens = {}
    for h in (24, 48, 72):
        r = a.dora(g.depot, "qualite-pfe-jira", h, g.branche)
        sens[f"{h}h"] = f"{r['livraisons_problematiques']}/{r['pr_fusionnees']}"
    res["sensibilite_fenetre"] = sens

    # Deploiement : une image est publiee a chaque push sur develop ou main une fois le job `publish` present.
    pub = premier_commit(g.depot, g.branche, "publish:", ".github/workflows/ci.yml")
    depl = {"job_publish_ajoute": pub, "publications": None, "deploiements_staging_auto": None}
    if pub:
        depuis = pub["date"]
        for cle, ref in (("publications_develop", g.branche), ("publications_main", g.main)):
            sortie = a.git(g.depot, "log", ref, "--first-parent", "--since=" + depuis, "--format=%H")
            depl[cle] = len(sortie.split())
        depl["publications"] = depl["publications_develop"] + depl["publications_main"]
        depl["deploiements_staging_auto"] = depl["publications_main"]
    res["deploiement"] = depl

    # Avant / apres pipeline (premiere CI en place sur develop)
    ci = premier_commit(g.depot, g.branche, "jobs:", ".github/workflows/ci.yml")
    res["premiere_ci"] = ci
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "dora-v1.json").write_text(json.dumps(res, indent=2, ensure_ascii=False, default=str), encoding="utf-8")
    print(json.dumps(res, indent=2, ensure_ascii=False, default=str))

    return res


if __name__ == "__main__":
    main()
