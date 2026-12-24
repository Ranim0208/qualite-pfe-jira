#!/usr/bin/env python3
"""Niveau Sigma de deux versions, a partir de fichiers de mesure (aucune valeur en dur).
Serie T : resultats Jest (JSON). Serie R : scan des routes sans jeton (CSV).
Usage, depuis la racine du depot :
  python3 -I sigma/sigma.py sigma/v0-jest.json sigma/v1-jest.json \
    docs/mesures/v0/scan-routes-sans-token.csv docs/mesures/v1/scan-routes-sans-token.csv
Dependance : scipy."""
import csv, json, sys
from scipy.stats import norm, beta, binomtest

DECALAGE = 1.5
PUBLIQUES = {"/api/auth/signup", "/api/auth/login"}  # sans jeton par conception


def lire_jest(fichier):
    """Critere -> True si defaut."""
    donnees = json.load(open(fichier, encoding="utf-8"))
    return {t["fullName"]: t["status"] != "passed"
            for s in donnees["testResults"] for t in s["assertionResults"]}


def lire_routes(fichier):
    """Route a proteger -> True si elle repond autre chose que 401."""
    lignes = csv.DictReader(open(fichier, encoding="utf-8-sig"))
    return {f"{r['Methode']} {r['Chemin']}": r["Statut"] != "401"
            for r in lignes if r["Chemin"] not in PUBLIQUES}


def niveau(taux):
    z = norm.ppf(1 - taux)
    return z, z + DECALAGE


def decrire(nom, serie):
    d, o = sum(serie.values()), len(serie)
    bas = 0.0 if d == 0 else beta.ppf(0.025, d, o - d + 1)
    haut = beta.ppf(0.975, d + 1, o - d)
    borne = beta.ppf(0.95, d + 1, o - d)  # borne superieure unilaterale a 95 %
    z, s = niveau(d / o) if d else (None, None)
    zb, sb = niveau(borne)
    ponctuel = f"DPMO={d / o * 1e6:,.0f} Z={z:.2f} sigma={s:.2f}" if d else "sigma non defini (0 defaut)"
    print(f"{nom:10s} {d}/{o}  {ponctuel} | taux IC95 [{bas:.2%} ; {haut:.2%}]"
          f" | borne 95 % : taux<={borne:.1%} DPMO<={borne * 1e6:,.0f} Z>={zb:.2f} sigma>={sb:.2f}")


def mcnemar(avant, apres):
    """Test exact : les memes opportunites sont mesurees deux fois."""
    corriges = sum(avant[k] and not apres[k] for k in avant)
    degrades = sum(apres[k] and not avant[k] for k in avant)
    n = corriges + degrades
    p = binomtest(corriges, n, 0.5).pvalue if n else 1.0
    print(f"  corriges={corriges} degrades={degrades} McNemar exact p={p:.2f}")


if __name__ == "__main__":
    t0, t1 = lire_jest(sys.argv[1]), lire_jest(sys.argv[2])
    r0, r1 = lire_routes(sys.argv[3]), lire_routes(sys.argv[4])
    for lettre, avant, apres in (("T", t0, t1), ("R", r0, r1)):
        if avant.keys() != apres.keys():
            sys.exit(f"Serie {lettre} : les opportunites different entre les deux versions")
        decrire(f"{lettre} avant", avant)
        decrire(f"{lettre} apres", apres)
        mcnemar(avant, apres)
        print("  defauts avant :", [k for k, v in avant.items() if v], "\n")
