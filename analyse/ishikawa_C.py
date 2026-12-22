"""Diagramme d'Ishikawa : défaut dominant du périmètre C (Tâches) -> docs/ishikawa-C.png

Usage (depuis la racine du dépôt) : python analyse/ishikawa_C.py
Même mise en page que docs/ishikawa-B.png. Seules les causes PROUVÉES figurent ici. Preuves et hypothèses : docs/ishikawa-C.md.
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
    "Méthode": (5.4, True, ["PR fusionnées par leur auteur (41/44)",
                             "Aucun test : task.js à 0 % de couverture"]),
    "Outils": (11.8, True, ["Lint non automatisé (3 erreurs dans C)",
                             "Pas de CI ni d'analyse SonarQube",
                             "Pas de règle sur les promesses"]),
    "Conception": (5.4, False, ["TasksPage : 771 lignes, complexité 147",
                                 "fetchTasks() relancé après 4 actions",
                                 "Chargements : console.error seul"]),
    "Compétences et temps": (11.8, False, ["Frontend écrit en 10 jours",
                                            "Page remaniée le 26/03 à 23:49"]),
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
            t = (i + 1) / (len(causes) + 1)
            yc = y_bout + (epine_y - y_bout) * t
            xc = x_bout + (x - x_bout) * t
            ax.plot([xc - 0.5, xc], [yc, yc], color=ENCRE2, lw=2)
            ax.text(xc - 0.6, yc, cause, ha="right", va="center", fontsize=12.5, color=ENCRE)
    ax.add_patch(FancyBboxPatch((14.35, 3.55), 3.3, 2.7, boxstyle="round,pad=0.02,rounding_size=0.15",
                                facecolor=ROUGE_FOND, edgecolor=ROUGE, lw=2.5))
    ax.text(16.0, 5.45, "Défaut dominant :\nappels asynchrones\nnon attendus", ha="center",
            va="center", fontsize=14, fontweight="bold", color=ROUGE, linespacing=1.5)
    ax.text(16.0, 4.15, "(TasksPage.jsx : 8 des\n9 bugs de C, règle S9383)", ha="center", va="center",
            fontsize=11.5, color=ROUGE, linespacing=1.5)
    ax.text(0.5, 9.25, "Ishikawa : périmètre C (Tâches), appels asynchrones non attendus", fontsize=22,
            fontweight="bold", color=ENCRE)
    ax.text(0.5, 0.35, "Cause racine : aucune barrière automatique (tests, lint, analyse) ni relecture avant la fusion. "
            "Sources : docs/ishikawa-C.md, docs/mesures/v0-C/, docs/dora.md", fontsize=11.5, color=ENCRE2)
    fig.savefig(ROOT / "docs/ishikawa-C.png", dpi=100, bbox_inches="tight", facecolor="white")


if __name__ == "__main__":
    main()
