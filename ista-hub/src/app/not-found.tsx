import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileQuestion, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center p-8 bg-background">
      <div className="w-16 h-16 rounded-full bg-warning/10 flex items-center justify-center mb-4">
        <FileQuestion size={32} className="text-warning" />
      </div>
      <h1 className="text-2xl font-bold text-foreground mb-1">Page introuvable</h1>
      <p className="text-sm text-text-secondary mb-6 max-w-md">
        La page que vous recherchez n&apos;existe pas ou a été déplacée.
      </p>
      <Link href="/dashboard">
        <Button className="gap-2">
          <Home size={16} />
          Retour au tableau de bord
        </Button>
      </Link>
    </div>
  );
}
