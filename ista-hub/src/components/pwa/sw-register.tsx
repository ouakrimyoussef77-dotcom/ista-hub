"use client";

import { useEffect } from "react";
import { logger } from "@/lib/logger";

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      const registerSW = async () => {
        try {
          const registration = await navigator.serviceWorker.register("/sw.js", {
            scope: "/",
          });

          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (newWorker) {
              newWorker.addEventListener("statechange", () => {
                if (
                  newWorker.state === "installed" &&
                  navigator.serviceWorker.controller
                ) {
                  // Notify UI that an update is available; UI decides when to apply it.
                  const event = new CustomEvent("sw-update-available", {
                    detail: { registration },
                  });
                  window.dispatchEvent(event);
                }
              });
            }
          });

          logger.info("Service worker registered successfully");
        } catch (err) {
          logger.error("Service worker registration failed:", err);
        }
      };

      if (document.readyState === "complete") {
        registerSW();
      } else {
        window.addEventListener("load", registerSW);
        return () => window.removeEventListener("load", registerSW);
      }
    }
  }, []);

  return null;
}
