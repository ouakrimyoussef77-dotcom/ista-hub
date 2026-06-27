"use client";

import { Search, X } from "lucide-react";
import { Input } from "./input";
import { cn } from "@/lib/utils";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (e: React.FormEvent) => void;
  placeholder?: string;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  onSubmit,
  placeholder = "Rechercher...",
  className,
}: SearchInputProps) {
  return (
    <form onSubmit={onSubmit} className={cn("relative w-full max-w-sm", className)}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted w-4 h-4 pointer-events-none" />
      <Input
        placeholder={placeholder}
        className="pl-9 pr-8 h-9 text-sm bg-surface/50 backdrop-blur-sm focus:bg-surface transition-colors"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground transition-colors cursor-pointer"
          aria-label="Effacer la recherche"
        >
          <X size={14} />
        </button>
      )}
    </form>
  );
}
