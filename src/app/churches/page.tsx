import type { Metadata } from "next";
import SiteNav from "@/components/site/SiteNav";
import SiteFooter from "@/components/site/SiteFooter";
import ComingSoon from "@/components/site/ComingSoon";

export const metadata: Metadata = {
  title: "Find a Church",
  description:
    "Find a Christ Apostolic Church near you — locate CASA fellowships, local assemblies, and churches connected to UENR Sunyani and beyond.",
  alternates: { canonical: "/churches" },
};

export default function ChurchesPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteNav />
      <ComingSoon title="Find a Church" />
      <SiteFooter />
    </div>
  );
}
