import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Paramètres",
  description: "Paramètres de votre compte : thème, préférences et configuration.",
};

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
