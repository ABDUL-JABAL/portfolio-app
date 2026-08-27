"use client";

import { FormEvent, useState } from "react";
import { sendContactMessage } from "@/lib/api";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const formElement = e.currentTarget;
    const form = new FormData(e.currentTarget);
    try {
      await sendContactMessage({
        name: String(form.get("name") || ""),
        email: String(form.get("email") || ""),
        subject: String(form.get("subject") || ""),
        message: String(form.get("message") || ""),
      });
      setStatus("sent");
      formElement.reset();
    } catch (err: any) {
      setStatus("error");
      setErrorMsg(err.message || "Something went wrong");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="name" required placeholder="Your Name" className="rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-600 dark:bg-transparent" />
        <input name="email" type="email" required placeholder="Your Email" className="rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-600 dark:bg-transparent" />
      </div>
      <input name="subject" placeholder="Subject" className="w-full rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-600 dark:bg-transparent" />
      <textarea name="message" required placeholder="Message" rows={5} className="w-full rounded-lg border border-gray-300 px-4 py-2 dark:border-gray-600 dark:bg-transparent" />
      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-full bg-primary px-6 py-2 font-medium text-white hover:opacity-90 disabled:opacity-50"
      >
        {status === "sending" ? "Sending..." : "Send"}
      </button>
      {status === "sent" && <p className="text-sm text-green-600">Message sent — thanks for reaching out!</p>}
      {status === "error" && <p className="text-sm text-red-600">{errorMsg}</p>}
    </form>
  );
}
