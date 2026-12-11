"use client";
import { useContext, useEffect, useState } from "react";
import { RouteContext } from "../components/ui/RouteContext";

export function useRoute() {
  const initialRoute = useContext(RouteContext);
  const [route, setRoute] = useState(initialRoute);
  useEffect(() => {
    const update = () => {
      if (location.hash && !location.hash.startsWith("#/")) return;
      try {
        setRoute(decodeURIComponent(location.hash.slice(2)) || initialRoute);
      } catch {
        setRoute("home");
      }
      window.scrollTo(0, 0);
    };
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, [initialRoute]);
  return route;
}
