import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatDateTime(date: Date | string | null): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("fr-FR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatRelativeTime(date: Date | string | null): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  if (hours < 24) return `Il y a ${hours}h`;
  if (days < 7) return `Il y a ${days} jours`;
  return formatDate(date);
}

export function truncate(str: string, length: number): string {
  if (!str) return "";
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

export function getInitials(name: string): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function getStatusColor(status: string): string {
  switch (status?.toLowerCase()) {
    case "present":
    case "active":
    case "confirmed":
    case "registered":
      return "success";
    case "absent":
    case "suspended":
    case "inactive":
      return "danger";
    case "late":
    case "waitlist":
    case "pending":
      return "warning";
    default:
      return "secondary";
  }
}

export function isValidImageUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;

  // Reject common garbage placeholder strings
  const lower = trimmed.toLowerCase();
  if (lower === "ex" || lower === "null" || lower === "undefined" || lower === "placeholder") {
    return false;
  }

  // Accept valid relative URLs starting with / (excluding //)
  if (trimmed.startsWith("/")) {
    return trimmed.length > 1 && !trimmed.startsWith("//");
  }

  // Accept valid absolute http/https URLs only if they match allowed hostnames configured in next.config.ts
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    const hostname = parsed.hostname.toLowerCase();
    const isAllowed = 
      hostname === "supabase.co" || 
      hostname.endsWith(".supabase.co") ||
      hostname === "supabase.in" ||
      hostname.endsWith(".supabase.in");
      
    return isAllowed;
  } catch (e) {
    return false;
  }
}

