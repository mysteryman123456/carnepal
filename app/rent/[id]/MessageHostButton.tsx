"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "@/components/Modal";

export default function MessageHostButton({
  carId,
  hostName,
  loggedIn,
}: {
  carId: string;
  hostName: string;
  loggedIn: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState("Hi, is this car available for the dates I picked?");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function start() {
    if (!loggedIn) {
      router.push("/login");
      return;
    }
    setOpen(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carId, body }),
    });
    setPending(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      return setError(j.error ?? "Could not send");
    }
    alert("Message sent!");
    setOpen(false);
  }

  return (
    <>
      <button onClick={start} className="btn-outline mt-4 w-full">Message Host</button>
      <Modal open={open} onClose={() => setOpen(false)} title={`Message ${hostName}`}>
        <form onSubmit={submit} className="space-y-3 text-sm">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={5}
            className="w-full rounded-md border border-gray-200 px-3 py-2"
          />
          {error ? <p className="text-xs text-red-600">{error}</p> : null}
          <button className="btn-primary w-full" disabled={pending || body.trim().length === 0}>
            {pending ? "Sending..." : "Send Message"}
          </button>
        </form>
      </Modal>
    </>
  );
}
