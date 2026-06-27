"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="fr">
      <body className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center text-center p-8 max-w-md">
          <div className="w-14 h-14 rounded-full bg-danger/10 flex items-center justify-center mb-4">
            <AlertTriangle size={28} className="text-danger" />
          </div>
          <h1 className="text-lg font-bold mb-1">Erreur critique</h1>
          <p className="text-sm text-text-secondary mb-6">
            Une erreur inattendue s&apos;est produite. Veuillez rafraîchir la page.
          </p>
          {process.env.NODE_ENV === "development" && (
            <pre className="text-xs text-left bg-surface-elevated border border-border rounded-lg p-3 mb-4 w-full overflow-auto text-danger">
              {error.message}
            </pre>
          )}
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-hover transition-colors"
          >
            <RefreshCw size={14} />
            Rafraîchir
          </button>
        </div>
      </body>
    </html>
  );
}
