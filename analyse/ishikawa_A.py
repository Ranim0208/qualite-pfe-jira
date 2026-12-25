"""Diagramme d'Ishikawa n°1 : défaut dominant du périmètre A -> docs/ishikawa-A.png

Usage (depuis la racine du dépôt) : python analyse/ishikawa_A.py
Même mise en page que docs/ishikawa-B.png. Les causes et leurs preuves sont dans docs/ishikawa-A.md.
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib.patches import FancyBboxPatch  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
BLEU, ENCRE, ENCRE2, ROUGE, ROUGE_FOND = "#2563eb", "#1e293b", "#6b7280", "#b91c1c", "#fde2e2"

FAMILLES = {
    # (x de l'arête sur l'épine, en haut ?) : causes
    "Méthode": (5.2, True, ["PR fusionnées par leur auteur (41/44)",
                             "Fusion ~2,5 min après le commit (médiane)",
                             "Aucun test exigé avant fusion"]),
    "Outils": (10.6, True, ["« npm run lint » existe mais non automatisé",
                             "Pas de CI ni d'analyse SonarQube",
                             "Pas de règle no-floating-promises"]),
    "Conception": (5.2, False, ["Hook de 475 lignes (complexité 85)",
                                 "fetchTasks() relancé après chaque action",
                                 "Pas de gestion d'erreur commune"]),
    "Compétences et temps": (10.6, False, ["Frontend écrit en 10 jours",
                                            "Découpage 3 jours avant la fin (26/03)",
                                            "async dans useEffect mal maîtrisé"]),
}


def main():
    fig, ax = plt.subplots(figsize=(18, 9.6))
    ax.set_xlim(0, 18)
    ax.set_ylim(0, 9.6)
    ax.axis("off")
    epine_y = 4.9
    ax.annotate("", xy=(14.3, epine_y), xytext=(0.5, epine_y),
                arrowprops=dict(arrowstyle="-|>", color=ENCRE, lw=4, mutation_scale=35))
    for nom, (x, haut, causes) in FAMILLES.items():
        y_bout = 8.3 if haut else 1.5
        x_bout = x - 1.4
        ax.plot([x_bout, x], [y_bout, epine_y], color=BLEU, lw=3)
        larg = 2.8 if nom != "Compétences et temps" else 3.2
        ax.add_patch(FancyBboxPatch((x_bout - larg / 2, y_bout + (0.3 if haut else -0.75)), larg, 0.45,
                                    boxstyle="round,pad=0.02,rounding_size=0.1", color=BLEU))
        ax.text(x_bout, y_bout + (0.52 if haut else -0.52), nom, ha="center", va="center",
                color="white", fontsize=15, fontweight="bold")
        for i, cause in enumerate(causes):
            t = (i + 1) / 4
            yc = y_bout + (epine_y - y_bout) * t
            xc = x_bout + (x - x_bout) * t
            ax.plot([xc - 0.5, xc], [yc, yc], color=ENCRE2, lw=2)
            ax.text(xc - 0.6, yc, cause, ha="right", va="center", fontsize=12.5, color=ENCRE)
    ax.add_patch(FancyBboxPatch((14.35, 3.55), 3.3, 2.7, boxstyle="round,pad=0.02,rounding_size=0.15",
                                facecolor=ROUGE_FOND, edgecolor=ROUGE, lw=2.5))
    ax.text(16.0, 5.55, "Défaut dominant :\nappels asynchrones\nnon attendus", ha="center",
            va="center", fontsize=15, fontweight="bold", color=ROUGE, linespacing=1.5)
    ax.text(16.0, 4.25, "(10 bugs S9383,\ndont 9 dans\nuseMyProject.js)", ha="center", va="center",
            fontsize=13, color=ROUGE, linespacing=1.5)
    ax.text(0.5, 9.25, "Ishikawa n°1 : périmètre A, appels asynchrones non attendus", fontsize=22,
            fontweight="bold", color=ENCRE)
    ax.text(0.5, 0.35, "Cause racine : aucune barrière automatique (lint, analyse) ni relecture avant la "
            "fusion, sous la pression de la date de fin. Sources : docs/ishikawa-A.md, docs/points-chauds.md, "
            "docs/dora.md", fontsize=11.5, color=ENCRE2)
    fig.savefig(ROOT / "docs/ishikawa-A.png", dpi=100, bbox_inches="tight", facecolor="white")


if __name__ == "__main__":
    main()
