"use client";
import { useEffect } from "react";

/** Registers the service worker so DINORT ONE installs as a PWA and shows an offline shell. */
export function ServiceWorker() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    if (window.location.protocol !== "https:" && window.location.hostname !== "localhost") return;
    const register = () => navigator.serviceWorker.register("/sw.js").catch(() => null);
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
