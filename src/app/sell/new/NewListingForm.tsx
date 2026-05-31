"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Initial = Partial<{
  id: string;
  listingType: string;
  status: string;
  title: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  pricePerDay: number;
  bodyType: string;
  fuelType: string;
  transmission: string;
  mileageKm: number;
  engineCc: number;
  power: string;
  seatingCapacity: number;
  location: string;
  description: string;
  coverImage: string;
}>;

export default function NewListingForm({ initial, mode = "create" }: { initial?: Initial; mode?: "create" | "edit" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const payload: Record<string, unknown> = {};
    for (const [k, v] of fd.entries()) if (v !== "") payload[k] = v;

    setSubmitting(true);
    const url = mode === "edit" && initial?.id ? `/api/cars/${initial.id}` : "/api/cars";
    const method = mode === "edit" ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSubmitting(false);

    if (res.status === 401) return router.push("/login");
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error ?? "Failed to save");
      return;
    }
    router.push("/sell");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <Field name="title" label="Title" placeholder="2022 Hyundai Creta" required defaultValue={initial?.title} />
      <Field name="brand" label="Brand" placeholder="Hyundai" required defaultValue={initial?.brand} />
      <Field name="model" label="Model" placeholder="Creta" required defaultValue={initial?.model} />
      <Field name="year" label="Year" type="number" placeholder="2022" required defaultValue={initial?.year?.toString()} />
      <Field name="price" label="Price (NPR)" type="number" placeholder="4250000" required defaultValue={initial?.price?.toString()} />
      <Field name="pricePerDay" label="Price/Day (NPR, rentals only)" type="number" defaultValue={initial?.pricePerDay?.toString()} />
      <SelectField
        name="listingType"
        label="Listing Type"
        defaultValue={initial?.listingType ?? "sale"}
        options={[
          { v: "sale", t: "For Sale" },
          { v: "rent", t: "For Rent" },
        ]}
      />
      <SelectField
        name="status"
        label="Status"
        defaultValue={initial?.status ?? "active"}
        options={[
          { v: "active", t: "Active" },
          { v: "draft", t: "Draft" },
          { v: "sold", t: "Sold" },
          { v: "rented", t: "Rented" },
          { v: "expired", t: "Expired" },
        ]}
      />
      <Field name="bodyType" label="Body Type" placeholder="SUV" defaultValue={initial?.bodyType} />
      <Field name="fuelType" label="Fuel Type" placeholder="Petrol" defaultValue={initial?.fuelType} />
      <Field name="transmission" label="Transmission" placeholder="Automatic" defaultValue={initial?.transmission} />
      <Field name="mileageKm" label="Mileage (km)" type="number" defaultValue={initial?.mileageKm?.toString()} />
      <Field name="engineCc" label="Engine (cc)" type="number" defaultValue={initial?.engineCc?.toString()} />
      <Field name="power" label="Power" placeholder="120 hp" defaultValue={initial?.power} />
      <Field name="seatingCapacity" label="Seats" type="number" defaultValue={initial?.seatingCapacity?.toString()} />
      <Field name="location" label="Location" placeholder="Kathmandu" defaultValue={initial?.location} />
      <Field name="coverImage" label="Cover Image URL" placeholder="https://..." defaultValue={initial?.coverImage} />
      <label className="block sm:col-span-2">
        <span className="text-xs text-gray-500">Description</span>
        <textarea
          name="description"
          rows={4}
          defaultValue={initial?.description}
          className="mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none focus:border-brand"
          placeholder="Tell buyers about your car..."
        />
      </label>

      {error ? <p className="text-sm text-red-600 sm:col-span-2">{error}</p> : null}
      <div className="sm:col-span-2">
        <button className="btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : mode === "edit" ? "Save Changes" : "Publish Listing"}
        </button>
      </div>
    </form>
  );
}

function Field({
  name,
  label,
  type = "text",
  placeholder,
  required,
  defaultValue,
}: {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs text-gray-500">{label}{required ? " *" : ""}</span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        defaultValue={defaultValue}
        className="mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm outline-none focus:border-brand"
      />
    </label>
  );
}

function SelectField({
  name,
  label,
  options,
  defaultValue,
}: {
  name: string;
  label: string;
  options: Array<{ v: string; t: string }>;
  defaultValue?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs text-gray-500">{label}</span>
      <select
        name={name}
        defaultValue={defaultValue ?? options[0]?.v}
        className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
      >
        {options.map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}
      </select>
    </label>
  );
}
