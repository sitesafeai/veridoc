import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin",
  description: "VeriDoc admin dashboard.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {children}
    </div>
  );
}

