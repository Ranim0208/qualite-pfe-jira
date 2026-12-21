const CODE_MESSAGES = {
  VALIDATION_ERROR: "Champs obligatoires manquants.",
  INVALID_STATUS: "Statut invalide.",
  CONFLICT: null, // use backend message directly (contains the title)
  NOT_FOUND: "Élément introuvable.",
  INVALID_ID: "Identifiant invalide.",
  INTERNAL_SERVER_ERROR: "Erreur interne du serveur. Réessayez plus tard.",
};

/**
 * @param {unknown} error - the caught axios error
 * @returns {string} - human-readable error message
 */
export function parseApiError(error) {
  const data = error?.response?.data;

  if (!data) {
    return error?.message || "Une erreur inattendue est survenue.";
  }

  const { code, message, details } = data;

  // If we have a mapped override, use it (null = fall through to backend message)
  if (code && code in CODE_MESSAGES && CODE_MESSAGES[code] !== null) {
    return CODE_MESSAGES[code];
  }

  // For CONFLICT and others: backend message is already user-friendly
  if (message) return message;

  return "Une erreur inattendue est survenue.";
}

/**
 * @param {unknown} error
 * @returns {{ code: string, message: string, details: any[] }}
 */
export function parseApiErrorFull(error) {
  const data = error?.response?.data;
  return {
    code: data?.code || "UNKNOWN",
    message: parseApiError(error),
    details: data?.details || [],
  };
}
