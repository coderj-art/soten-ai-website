"use client";
import { useState } from "react";

export default function EmailForm() {
  const [state, set] = useState<"idle" | "busy" | "ok" | "bad" | "fail">("idle");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    set("busy");
    try {
      const r = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      set(r.ok ? "ok" : r.status === 400 ? "bad" : "fail");
    } catch { set("fail"); }
  }
  if (state === "ok") return <p role="status" className="done">Check your inbox to confirm your email.</p>;
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="email">Email</label>
      <div className="row">
        <input onChange={() => set("idle")} id="email" name="email" type="email" autoComplete="email" required aria-describedby="email-msg" aria-invalid={state === "bad"} />
        <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Sending" : "Send me updates"}</button>
      </div>
      <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p id="email-msg" role="status">
        {state === "bad" && "That email doesn't look right. Check it and try again."}
        {state === "fail" && "That didn't send. Please try again in a few minutes."}
      </p>
      <p className="fine">Occasional emails from Soten. Unsubscribe any time. <a href="/privacy">Privacy</a></p>
    </form>
  );
}
