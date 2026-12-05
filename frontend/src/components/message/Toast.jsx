import { useEffect, useState } from "react";
import "../../styles/toast.css";

export default function Toast({ message, type, onClose }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // affiche le toast
    setVisible(true);

    const timer = setTimeout(() => {
      setVisible(false); // déclenche la disparition
      // on ferme complètement après transition
      setTimeout(onClose, 300); // correspond à transition-duration
    }, 3000); // 3 secondes

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`toast ${type} ${visible ? "show" : ""}`}>{message}</div>
  );
}
