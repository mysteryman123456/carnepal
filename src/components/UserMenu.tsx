"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserRound, LogOut, Inbox, ListChecks } from "lucide-react";

export default function UserMenu({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-gray-200 px-3 py-1.5 text-sm hover:bg-gray-50"
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-50 text-brand">
          <UserRound size={14} />
        </span>
        {name.split(" ")[0]}
      </button>
      {open ? (
        <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-md border border-gray-200 bg-white shadow-lg">
          <Link href="/sell" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50" onClick={() => setOpen(false)}>
            <ListChecks size={14} /> My Listings
          </Link>
          <Link href="/messages" className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50" onClick={() => setOpen(false)}>
            <Inbox size={14} /> Messages
          </Link>
          <button
            onClick={logout}
            className="flex w-full items-center gap-2 border-t border-gray-100 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      ) : null}
    </div>
  );
}
