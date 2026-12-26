"""Diagramme d'Ishikawa : défaut dominant du périmètre B -> docs/ishikawa-B.png

Usage (depuis la racine du dépôt) : python analyse/ishikawa_B.py
Reprend le contenu du diagramme existant. Détail : docs/ishikawa-B.md.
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
    "Méthode": (5.4, True, ["Pas de relecture des routes / PRs",
                             "Aucun test exigé avant fusion",
                             "Pas de checklist sécurité"]),
    "Outils": (11.8, True, ["Pas de lint / SAST en chaîne",
                            "Pas d'alerte automatique (CI)",
                            "Scan de routes non lancé"]),
    "Conception": (5.4, False, ["Routes non protégées par défaut",
                                "CORS non restreint (*)",
                                "HTML des rapports non échappé"]),
    "Compétences et temps": (11.8, False, ["PFE sans exigence sécurité",
                                           "Peu de temps pour la sécurité",
                                           "Sécurité non priorisée"]),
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
    ax.text(16.0, 5.45, "Défaut dominant :\nAPI et rapports\nexposés", ha="center",
            va="center", fontsize=14, fontweight="bold", color=ROUGE, linespacing=1.5)
    ax.text(16.0, 4.15, "(route ouverte,\nCORS *, injection HTML)", ha="center", va="center",
            fontsize=11.5, color=ROUGE, linespacing=1.5)
    ax.text(0.5, 9.25, "Ishikawa n°2 : périmètre B, API et rapports exposés", fontsize=22,
            fontweight="bold", color=ENCRE)
    ax.text(0.5, 0.35, "Cause racine : aucune barrière automatique (tests, lint, analyse) ni relecture avant la fusion du code. "
            "Source : docs/analyse-perimetre-B.md", fontsize=11.5, color=ENCRE2)
    fig.savefig(ROOT / "docs/ishikawa-B.png", dpi=100, bbox_inches="tight", facecolor="white")


if __name__ == "__main__":
    main()
