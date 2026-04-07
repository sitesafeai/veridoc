import { WorkspaceSidebar } from "@/components/workspace-sidebar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Classify",
  description:
    "Get HTS code, duty rate, and landed cost estimate from a product description.",
};

export default function ClassifyLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col px-4 py-8 sm:px-6 lg:flex-row lg:gap-8 lg:px-8">
      <WorkspaceSidebar />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
