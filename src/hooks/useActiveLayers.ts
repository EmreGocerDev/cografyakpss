import { useState, useCallback } from "react";
import type { LayerId } from "../types/geography";

export function useActiveLayers(initial: LayerId[] = ["border-gates"]) {
  const [activeLayers, setActiveLayers] = useState<Set<LayerId>>(
    new Set(initial),
  );

  const toggleLayer = useCallback((id: LayerId) => {
    setActiveLayers((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  return { activeLayers, toggleLayer };
}
