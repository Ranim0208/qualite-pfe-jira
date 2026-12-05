import { useState } from "react";
import { parseApiError } from "../utils/Apierror.js";

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((p) => [...p, { id, message, type }]);
  };

  const removeToast = (id) => setToasts((p) => p.filter((t) => t.id !== id));

  /**
   * Call this in every catch block — it reads the backend error structure
   * and shows the right message automatically.
   */
  const toastError = (error, fallback = "Une erreur est survenue.") => {
    const message = parseApiError(error) || fallback;
    addToast(message, "error");
  };

  return { toasts, addToast, removeToast, toastError };
}
