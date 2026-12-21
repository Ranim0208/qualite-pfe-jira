#!/usr/bin/env python3
"""Calcul du niveau Sigma (DPO, DPMO, rendement, Z, Sigma avec decalage 1,5)
a partir des resultats Jest de v0 et v1 et du scan de routes.
Usage : python3 -I sigma.py v0-jest.json v1-jest.json
Dependance : scipy (norm, beta, fisher_exact)."""
import json, sys
from scipy.stats import norm, beta, fisher_exact
SHIFT = 1.5

def lire(fichier):
    d = json.load(open(fichier, encoding="utf-8"))
    res = {}
    for s in d["testResults"]:
        for t in s["assertionResults"]:
            res[t["fullName"]] = t["status"] != "passed"
    return res

def sigma(defauts, opp):
    """Retourne DPO, DPMO, rendement, Z, sigma. Si 0 defaut : borne a 95 %
    (regle des trois, exacte : p = 1 - 0.05**(1/n))."""
    borne = defauts == 0
    dpo = 1 - 0.05 ** (1 / opp) if borne else defauts / opp
    z = norm.ppf(1 - dpo)
    return dict(defauts=defauts, opp=opp, dpo=dpo, dpmo=dpo * 1e6,
                rendement=(1 - dpo) * 100, z=z, sigma=z + SHIFT, borne=borne)

def intervalle(d, n):
    """Intervalle de Clopper-Pearson a 95 % sur le taux de defauts."""
    lo = 0.0 if d == 0 else beta.ppf(0.025, d, n - d + 1)
    hi = 1.0 if d == n else beta.ppf(0.975, d + 1, n - d)
    return lo, hi

def ligne(nom, d, n):
    r = sigma(d, n)
    lo, hi = intervalle(d, n)
    print(f"{nom:18s} {d}/{n}  DPO={r['dpo']:.4f}{'*' if r['borne'] else ' '} "
          f"DPMO={r['dpmo']:,.0f}  rend.={r['rendement']:.1f}%  Z={r['z']:.2f}  "
          f"sigma={r['sigma']:.2f}{'*' if r['borne'] else ''}  IC95 taux=[{lo:.3f};{hi:.3f}]")
    return r

if __name__ == "__main__":
    v0, v1 = lire(sys.argv[1]), lire(sys.argv[2])
    assert v0.keys() == v1.keys(), "Les deux versions doivent avoir les memes criteres"
    n = len(v0)
    d0, d1 = sum(v0.values()), sum(v1.values())
    print("* = borne a 95 % (0 defaut observe), non estimation ponctuelle\n")
    ligne("Tests v0", d0, n); ligne("Tests v1", d1, n)
    print("Fisher exact (tests) p =", round(fisher_exact([[d0, n-d0], [d1, n-d1]])[1], 3))
    ligne("Routes v0", 1, 51); ligne("Routes v1", 0, 51)
    print("Fisher exact (routes) p =", round(fisher_exact([[1, 50], [0, 51]])[1], 3))
    print("\nCriteres en echec en v0 :")
    for k, v in v0.items():
        if v: print(" -", k)
