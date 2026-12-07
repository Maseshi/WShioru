import { useEffect, useState } from "react";
import { getDatabase, onValue, ref } from "firebase/database";

export function useAiEnabled() {
  const [aiEnabled, setAiEnabled] = useState(false);
  useEffect(() => {
    let features: { aiEnabled?: unknown; updatedAt?: unknown } | null = null;
    const refresh = () => {
      const updatedAt = features?.updatedAt;
      setAiEnabled(
        features?.aiEnabled === true &&
          typeof updatedAt === "number" &&
          Number.isFinite(updatedAt) &&
          updatedAt <= Date.now() + 30000 &&
          Date.now() - updatedAt < 180000,
      );
    };
    const unsubscribe = onValue(
      ref(getDatabase(), "information/features"),
      (snapshot) => {
        features = snapshot.val();
        refresh();
      },
      () => {
        features = null;
        refresh();
      },
    );
    const timer = setInterval(refresh, 30000);
    return () => {
      unsubscribe();
      clearInterval(timer);
    };
  }, []);
  return aiEnabled;
}
