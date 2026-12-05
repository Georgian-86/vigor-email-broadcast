import { notFound } from "next/navigation";
import { UiInventory } from "./inventory";

export const metadata = { title: "UI inventory" };

/** Dev-only visual inventory of every component in every state. 404 in production. */
export default function DevUiPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <UiInventory />;
}
