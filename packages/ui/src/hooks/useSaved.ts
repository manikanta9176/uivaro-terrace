"use client";
import { useEffect, useRef, useState } from "react";

export function useSaved<T>(
  key: string,
  fallback: T,
): [T, (value: T | ((old: T) => T)) => void] {
  const [value, setValue] = useState<T>(fallback);
  const ready = useRef(false);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored) setValue(JSON.parse(stored));
    } catch {}
    ready.current = true;
  }, [key]);
  function save(next: T | ((old: T) => T)) {
    setValue((old) => {
      const result =
        typeof next === "function" ? (next as (old: T) => T)(old) : next;
      try {
        if (ready.current) localStorage.setItem(key, JSON.stringify(result));
      } catch {}
      return result;
    });
  }
  return [value, save];
}
