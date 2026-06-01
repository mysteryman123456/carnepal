"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BRANDS } from "@/lib/brands";

type CarOption = { id: string; title: string; brand: string; year: number };

export default function ComparePicker({
  side,
  current,
}: {
  side: "a" | "b";
  current?: string;
}) {
  const router = useRouter();
  const sp = useSearchParams();

  const [brand, setBrand] = useState<string>("");
  const [cars, setCars] = useState<CarOption[]>([]);
  const [loading, setLoading] = useState(false);

  // Load all cars for the selected brand (or all brands when none selected).
  useEffect(() => {
    setLoading(true);
    const url = brand ? `/api/cars/list?brand=${encodeURIComponent(brand)}` : "/api/cars/list";
    fetch(url)
      .then((r) => r.json())
      .then((j) => setCars(j.cars ?? []))
      .finally(() => setLoading(false));
  }, [brand]);

  function pickCar(value: string) {
    const next = new URLSearchParams(sp);
    if (value) next.set(side, value);
    else next.delete(side);
    router.push(`/compare?${next.toString()}`);
  }

  function clear() {
    const next = new URLSearchParams(sp);
    next.delete(side);
    router.push(`/compare?${next.toString()}`);
  }

  return (
    <div className="space-y-2">
      <label className="block text-left">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Brand</span>
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:border-brand"
        >
          <option value="">All Brands</option>
          {BRANDS.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </label>

      <label className="block text-left">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">Car</span>
        <select
          value={current ?? ""}
          onChange={(e) => pickCar(e.target.value)}
          disabled={loading}
          className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:border-brand disabled:bg-gray-50"
        >
          <option value="">{loading ? "Loading..." : cars.length === 0 ? "No cars in this brand" : "Select a car"}</option>
          {cars.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </label>

      {current ? (
        <button onClick={clear} type="button" className="text-xs text-gray-500 hover:text-brand">
          Remove selection
        </button>
      ) : null}
    </div>
  );
}
