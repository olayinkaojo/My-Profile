"use client"

import { useState } from "react"

const field =
  "w-full border border-rule bg-surface px-3 py-2.5 text-[0.9375rem] text-fg outline-none transition-colors duration-150 ease-snap placeholder:text-fg-3 focus:border-fg-2"

/** No backend: composes a mailto so nothing is stored or sent through a third party. */
export default function ContactForm({ email }: { email: string }) {
  const [sent, setSent] = useState(false)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get("name") ?? "")
    const from = String(data.get("email") ?? "")
    const message = String(data.get("message") ?? "")
    const subject = encodeURIComponent(`Portfolio enquiry — ${name}`)
    const body = encodeURIComponent(`${message}\n\n— ${name} <${from}>`)
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`
    setSent(true)
  }

  if (sent) {
    return (
      <div className="border border-rule p-6">
        <p className="font-mono text-sm text-fg">Your mail client should open with the message filled in.</p>
        <p className="mt-2 text-[0.9375rem] text-fg-2">
          If nothing opened, write to{" "}
          <a href={`mailto:${email}`} className="link">
            {email}
          </a>
          .
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="label">Name</span>
          <input name="name" required autoComplete="name" className={field} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="label">Email</span>
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
      </div>
      <label className="flex flex-col gap-2">
        <span className="label">Message</span>
        <textarea name="message" required rows={5} className={`${field} resize-y`} />
      </label>
      <button type="submit" className="btn btn-primary self-start">
        Compose email →
      </button>
    </form>
  )
}
