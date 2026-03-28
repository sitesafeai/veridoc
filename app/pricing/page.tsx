import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing",
  description: "VeriDoc pricing overview.",
};

const tiers = [
  {
    name: "Starter",
    price: "$0",
    detail: "Prototype / self-hosted",
    bullets: ["Use your own Groq or OpenAI key", "Runs in your Next.js dev or deploy", "No vendor lock-in for the demo"],
    cta: "Use the product",
    href: "/product",
    featured: false,
  },
  {
    name: "Team",
    price: "Custom",
    detail: "When you are ready to productize",
    bullets: ["SSO and org roles", "API rate limits and audit logs", "Dedicated support"],
    cta: "Contact us",
    href: "/contact",
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    detail: "High volume & compliance",
    bullets: ["Private deployment options", "Custom models and parsers", "SLA and security review"],
    cta: "Contact us",
    href: "/contact",
    featured: false,
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Pricing</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-600 dark:text-zinc-400">
          Today this repo is a demo you run yourself. Below is a simple framing for where VeriDoc could
          go — not a live checkout.
        </p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {tiers.map((tier) => (
          <div
            key={tier.name}
            className={
              tier.featured
                ? "flex flex-col rounded-xl border-2 border-emerald-600/40 bg-white p-6 shadow-md dark:border-emerald-500/30 dark:bg-zinc-950"
                : "flex flex-col rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
            }
          >
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{tier.name}</p>
            <p className="mt-2 text-3xl font-semibold text-zinc-900 dark:text-zinc-50">{tier.price}</p>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{tier.detail}</p>
            <ul className="mt-6 flex-1 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
              {tier.bullets.map((b) => (
                <li key={b} className="flex gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400">✓</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <Link
              href={tier.href}
              className={
                tier.featured
                  ? "mt-8 inline-flex justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-emerald-700"
                  : "mt-8 inline-flex justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-center text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              }
            >
              {tier.cta}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
