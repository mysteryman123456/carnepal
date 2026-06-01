"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Phone, MessageSquare, Calendar, ClipboardCheck } from "lucide-react";
import Modal from "@/components/Modal";
import { formatNpr } from "@/lib/utils";

type Props = {
  carId: string;
  price: number;
  sellerPhone: string | null;
  sellerName: string;
  isOwner: boolean;
  loggedIn: boolean;
};

export default function BuyActions({ carId, price, sellerPhone, sellerName, isOwner, loggedIn }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState<null | "emi" | "drive" | "contact">(null);

  function need(action: () => void) {
    return () => {
      if (!loggedIn) {
        router.push("/login");
        return;
      }
      action();
    };
  }

  return (
    <>
      <div className="space-y-3">
        <button
          className="btn-primary w-full"
          onClick={() => setOpen("emi")}
        >
          <ClipboardCheck size={16} className="mr-2" /> Check EMI Options
        </button>
        <button
          className="btn-outline w-full"
          disabled={isOwner}
          onClick={need(() => setOpen("drive"))}
        >
          <Calendar size={16} className="mr-2" /> Book Test Drive
        </button>
        <button
          className="btn-outline w-full"
          disabled={isOwner}
          onClick={need(() => setOpen("contact"))}
        >
          <MessageSquare size={16} className="mr-2" /> Contact Seller
        </button>
        {sellerPhone ? (
          <a href={`tel:${sellerPhone}`} className="btn-outline flex w-full items-center justify-center">
            <Phone size={16} className="mr-2" /> Call Seller
          </a>
        ) : null}
      </div>

      <Modal open={open === "emi"} onClose={() => setOpen(null)} title="EMI Calculator">
        <EmiCalculator price={price} />
      </Modal>

      <Modal open={open === "drive"} onClose={() => setOpen(null)} title="Book a Test Drive">
        <TestDriveForm carId={carId} onDone={() => setOpen(null)} />
      </Modal>

      <Modal open={open === "contact"} onClose={() => setOpen(null)} title={`Message ${sellerName}`}>
        <ContactForm carId={carId} onDone={() => setOpen(null)} />
      </Modal>
    </>
  );
}

function EmiCalculator({ price }: { price: number }) {
  const [down, setDown] = useState(Math.round(price * 0.2));
  const [tenure, setTenure] = useState(60);
  const [rate, setRate] = useState(11.5);
  const principal = Math.max(0, price - down);
  const r = rate / 1200;
  const emi = r === 0 ? principal / tenure : (principal * r * Math.pow(1 + r, tenure)) / (Math.pow(1 + r, tenure) - 1);

  return (
    <div className="space-y-3 text-sm">
      <Row label="On-Road Price" value={formatNpr(price)} />
      <Field label={`Down Payment: ${formatNpr(down)}`}>
        <input type="range" min={0} max={price} value={down} step={10000} onChange={(e) => setDown(Number(e.target.value))} className="w-full" />
      </Field>
      <Field label={`Tenure: ${tenure} months`}>
        <input type="range" min={12} max={84} step={6} value={tenure} onChange={(e) => setTenure(Number(e.target.value))} className="w-full" />
      </Field>
      <Field label={`Interest Rate: ${rate}%`}>
        <input type="range" min={6} max={20} step={0.25} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full" />
      </Field>
      <div className="rounded-md bg-brand-50 p-3 text-center">
        <div className="text-xs text-gray-500">Estimated Monthly EMI</div>
        <div className="text-2xl font-bold text-brand">{formatNpr(Math.round(emi))}</div>
      </div>
    </div>
  );
}

function TestDriveForm({ carId, onDone }: { carId: string; onDone: () => void }) {
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!date) return setError("Pick a date");
    setPending(true);
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ carId, type: "test_drive", pickupDate: date }),
    });
    setPending(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      return setError(j.error ?? "Could not book");
    }
    alert("Test drive requested!");
    onDone();
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <label className="block">
        <span className="text-xs text-gray-500">Preferred Date</span>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-200 px-3 py-2"
        />
      </label>
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
      <button className="btn-primary w-full" disabled={pending}>{pending ? "Booking..." : "Confirm"}</button>
    </form>
  );
}

function ContactForm({ carId, onDone }: { carId: string; onDone: () => void }) {
  const [body, setBody] = useState("Hi, is this car still available?");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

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
    onDone();
  }

  return (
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
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-gray-700">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1 text-xs text-gray-500">{label}</div>
      {children}
    </div>
  );
}
