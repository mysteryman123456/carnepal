"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { BRANDS, LOCATIONS, PRICE_OPTIONS } from "@/lib/brands";

type Initial = {
  brand?: string;
  location?: string;
  price?: string;
  q?: string;
};

export default function BuyFilters({ initial }: { initial: Initial }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [brand, setBrand] = useState(initial.brand ?? "");
  const [location, setLocation] = useState(initial.location ?? "");
  const [price, setPrice] = useState(initial.price ?? "any");
  const [q, setQ] = useState(initial.q ?? "");

  // Sync state when external URL changes (e.g. clear filters link).
  useEffect(() => {
    setBrand(initial.brand ?? "");
    setLocation(initial.location ?? "");
    setPrice(initial.price ?? "any");
    setQ(initial.q ?? "");
  }, [initial.brand, initial.location, initial.price, initial.q]);

  function apply(next: Partial<Initial>) {
    const params = new URLSearchParams();
    const merged = {
      brand: next.brand ?? brand,
      location: next.location ?? location,
      price: next.price ?? price,
      q: next.q ?? q,
    };
    if (merged.brand) params.set("brand", merged.brand);
    if (merged.location) params.set("location", merged.location);
    if (merged.price && merged.price !== "any") params.set("price", merged.price);
    if (merged.q && merged.q.trim()) params.set("q", merged.q.trim());
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/buy?${qs}` : "/buy");
    });
  }

  // Debounce free-text search
  useEffect(() => {
    const t = setTimeout(() => {
      if (q !== (initial.q ?? "")) apply({ q });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="card mt-6 grid gap-3 p-5 md:grid-cols-5">
      <label className="block">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Brand</span>
        <select
          value={brand}
          onChange={(e) => {
            setBrand(e.target.value);
            apply({ brand: e.target.value });
          }}
          className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:border-brand"
        >
          <option value="">All Brands</option>
          {BRANDS.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Location</span>
        <select
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            apply({ location: e.target.value });
          }}
          className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:border-brand"
        >
          <option value="">All Locations</option>
          {LOCATIONS.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Price Range</span>
        <select
          value={price}
          onChange={(e) => {
            setPrice(e.target.value);
            apply({ price: e.target.value });
          }}
          className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:border-brand"
        >
          {PRICE_OPTIONS.map((o) => (
            <option key={o.v} value={o.v}>{o.t}</option>
          ))}
        </select>
      </label>

      <label className="block md:col-span-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Search Title</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="e.g. RS5, Creta, 911..."
          className="mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-brand"
        />
      </label>
    </div>
  );
}
