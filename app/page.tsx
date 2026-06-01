import Link from "next/link";
import Image from "next/image";
import { ShieldCheck, Globe, BadgePercent, Headphones, ShoppingCart, Search, GitCompare, BookOpen } from "lucide-react";
import SiteShell from "@/components/SiteShell";
import CarCard from "@/components/CarCard";
import { connectDb } from "@/db/mongoose";
import { Car } from "@/db/models/Car";
import { serializeCar } from "@/db/serialize";
import { BRANDS, LOCATIONS, PRICE_OPTIONS } from "@/lib/brands";

export const dynamic = "force-dynamic";

async function getFeatured() {
  await connectDb();
  const rows = await Car.find({ status: "active", featured: true })
    .sort({ createdAt: -1 })
    .limit(4)
    .lean();
  return rows.map(serializeCar);
}

export default async function HomePage() {
  const featured = await getFeatured();
  return (
    <SiteShell>
      {/* Hero */}
      <section className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">
            Buy or Rent Cars
            <br />
            <span className="text-brand">Easily in Nepal</span>
          </h1>
          <p className="mt-4 max-w-md text-gray-600">
            Find the perfect car that fits your budget and needs. Trusted by thousands of happy customers.
          </p>
          <div className="mt-6 flex gap-3">
            <Link href="/buy" className="btn-primary"><ShoppingCart size={16} className="mr-2" /> Buy a Car</Link>
            <Link href="/rent" className="btn-outline"><BookOpen size={16} className="mr-2" /> Rent a Car</Link>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <div className="flex -space-x-2">
              {[1, 2, 3, 4].map((i) => (
                <span key={i} className="h-8 w-8 rounded-full border-2 border-white bg-gradient-to-br from-brand-500 to-brand-700" />
              ))}
            </div>
            <div className="text-sm">
              <div className="font-semibold">1000+ Happy Customers</div>
              <div className="text-xs text-amber-500">★ 4.8 (500+ Reviews)</div>
            </div>
          </div>
        </div>
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-gray-100">
          <Image
            src="https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=1600"
            alt="Hero car"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* Real working search bar */}
      <form action="/buy" className="card mt-10 grid items-end gap-4 p-5 md:grid-cols-5">
        <label className="block">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">LOCATION</span>
          <select name="location" defaultValue="" className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:border-brand">
            <option value="">All</option>
            {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">BRAND</span>
          <select name="brand" defaultValue="" className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:border-brand">
            <option value="">All Brands</option>
            {BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">PRICE RANGE</span>
          <select name="price" defaultValue="any" className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:border-brand">
            {PRICE_OPTIONS.map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">SEARCH</span>
          <input name="q" placeholder="Audi RS5..." className="mt-1 w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-brand" />
        </label>
        <button type="submit" className="btn-primary h-11">
          <Search size={16} className="mr-2" /> Search Cars
        </button>
      </form>

      {/* Trust strip */}
      <section className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { Icon: ShieldCheck, t: "Verified Sellers", s: "Trusted and verified sellers only" },
          { Icon: Globe, t: "Secure Payments", s: "100% safe and secure transactions" },
          { Icon: BadgePercent, t: "Best Price Guarantee", s: "Get the best deals in the market" },
          { Icon: Headphones, t: "24/7 Support", s: "We're here to help you anytime" },
        ].map(({ Icon, t, s }) => (
          <div key={t} className="card flex items-start gap-3 p-4">
            <span className="grid h-10 w-10 place-items-center rounded-md bg-brand-50 text-brand">
              <Icon size={18} />
            </span>
            <div>
              <div className="text-sm font-semibold">{t}</div>
              <div className="text-xs text-gray-500">{s}</div>
            </div>
          </div>
        ))}
      </section>

      {/* Featured cars */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Featured Cars</h2>
          <Link href="/buy" className="text-sm text-brand">View All</Link>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((c) => (
            <CarCard key={c.id} car={c} />
          ))}
        </div>
      </section>

      {/* How it works + Compare */}
      <section className="mt-12 grid gap-5 md:grid-cols-3">
        <div className="card p-6 md:col-span-2">
          <h3 className="text-lg font-semibold">How It Works</h3>
          <p className="text-sm text-gray-500">See how easy it is to buy or rent a car.</p>
          <ul className="mt-5 space-y-3">
            {[
              { n: 1, t: "Search", s: "Find the perfect car for you", href: "/buy" },
              { n: 2, t: "Compare", s: "Compare prices and features", href: "/compare" },
              { n: 3, t: "Contact & Book", s: "Connect with sellers and book easily", href: "/buy" },
            ].map((s) => (
              <Link key={s.n} href={s.href} className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3 hover:bg-gray-100">
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand">{s.n}</span>
                  <div>
                    <div className="font-medium">{s.t}</div>
                    <div className="text-xs text-gray-500">{s.s}</div>
                  </div>
                </div>
                <span className="text-brand">→</span>
              </Link>
            ))}
          </ul>
        </div>
        <div className="card flex flex-col justify-between p-6">
          <div>
            <h3 className="text-lg font-semibold">Compare Cars Easily</h3>
            <p className="mt-1 text-sm text-gray-500">
              Compare multiple cars side by side and choose the best.
            </p>
          </div>
          <Link href="/compare" className="btn-primary mt-4 w-full">
            <GitCompare size={16} className="mr-2" /> Compare Now
          </Link>
        </div>
      </section>
    </SiteShell>
  );
}
