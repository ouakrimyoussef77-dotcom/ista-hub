"use client";

import { useEffect } from "react";
import * as Sentry from "@sentry/nextjs";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface ErrorFallbackProps {
  error?: Error;
  reset?: () => void;
  title?: string;
  description?: string;
  fullPage?: boolean;
}

export function ErrorFallback({
  error,
  reset,
  title = "Une erreur est survenue",
  description = "Nous n'avons pas pu charger cette page. Veuillez réessayer.",
  fullPage = false,
}: ErrorFallbackProps) {
  useEffect(() => {
    if (error) {
      Sentry.captureException(error);
    }
  }, [error]);

  const content = (
    <div className="flex flex-col items-center justify-center text-center p-8">
      <div className="w-14 h-14 rounded-full bg-danger/10 flex items-center justify-center mb-4">
        <AlertTriangle size={28} className="text-danger" />
      </div>
      <h2 className="text-lg font-bold text-foreground mb-1">{title}</h2>
      <p className="text-sm text-text-secondary mb-6 max-w-md">
        {description}
      </p>
      {error && process.env.NODE_ENV === "development" && (
        <pre className="text-xs text-left bg-surface-elevated border border-border rounded-lg p-3 mb-4 max-w-full overflow-auto text-danger">
          {error.message}
        </pre>
      )}
      <div className="flex items-center gap-3">
        {reset && (
          <Button onClick={reset} size="sm" className="gap-2">
            <RefreshCw size={14} />
            Réessayer
          </Button>
        )}
        <Link href="/dashboard">
          <Button variant="outline" size="sm" className="gap-2">
            <Home size={14} />
            Tableau de bord
          </Button>
        </Link>
      </div>
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        {content}
      </div>
    );
  }

  return content;
}
