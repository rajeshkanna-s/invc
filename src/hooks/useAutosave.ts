import { useEffect, useRef } from "react";
import { lsSet } from "./useLocalStorage";

export function useAutosave<T>(key: string, value: T, delay = 800) {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => {
      lsSet(key, value);
    }, delay);
    return () => clearTimeout(t);
  }, [key, value, delay]);
}
