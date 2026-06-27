import { Metadata } from "next";
import MessagesClient from "./MessagesClient";

export const metadata: Metadata = {
  title: "Messagerie",
  description: "Messagerie instantanée — discussions directes, groupes et canaux clubs.",
};

export default function MessagesPage() {
  return <MessagesClient />;
}
