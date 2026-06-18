import type { Metadata } from "next";
import { EditorialHome } from "@/components/home/EditorialHome";
import { HOME_DESCRIPTION, HOME_TITLE } from "@/lib/seo";

export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
};

export default function HomePage() {
  return <EditorialHome />;
}
