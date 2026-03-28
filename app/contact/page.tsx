"use client";

import { useState } from "react";

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const subject = encodeURIComponent("VeriDoc inquiry");
    const body = encodeURIComponent(
      `From: ${data.get("name")} <${data.get("email")}>\n\n${data.get("message")}`,
    );
    window.location.href = `mailto:hello@veridoc.example?subject=${subject}&body=${body}`;
    setSent(true);
    form.reset();
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Contact</h1>
      <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
        Send a note — opens your email client with a prefilled message. Replace{" "}
        <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">hello@veridoc.example</code>{" "}
        in <code className="rounded bg-zinc-200 px-1 text-xs dark:bg-zinc-800">app/contact/page.tsx</code>{" "}
        with your real address when you deploy.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Name
          <input
            name="name"
            type="text"
            required
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            placeholder="Alex Merchant"
          />
        </label>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Your email
          <input
            name="email"
            type="email"
            required
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            placeholder="you@company.com"
          />
        </label>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Message
          <textarea
            name="message"
            required
            rows={5}
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            placeholder="Tell us about your use case…"
          />
        </label>
        <button
          type="submit"
          className="w-full rounded-lg bg-zinc-900 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          Open email draft
        </button>
      </form>

      {sent && (
        <p className="mt-4 text-sm text-emerald-700 dark:text-emerald-400" role="status">
          If your mail client opened, you are set. If nothing happened, check that a default email app
          is configured.
        </p>
      )}
    </div>
  );
}
