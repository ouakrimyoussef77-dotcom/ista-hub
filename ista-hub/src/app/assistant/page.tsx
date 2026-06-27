import { Metadata } from "next";
import AssistantPage from "@/components/ai/AssistantPage";

export const metadata: Metadata = {
  title: "Assistant IA",
  description: "Assistant académique intelligent — posez des questions sur vos cours, notes, présence et plus.",
};

export default function AssistantRoute() {
  return <AssistantPage />;
}
