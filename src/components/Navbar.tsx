import Link from "next/link";
import { Car, UserRound } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import UserMenu from "./UserMenu";

const links = [
  { href: "/", label: "Home" },
  { href: "/buy", label: "Buy Cars" },
  { href: "/rent", label: "Rent Cars" },
  { href: "/sell", label: "Sell Your Car" },
  { href: "/compare", label: "Compare" },
];

export default async function Navbar() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold text-gray-900">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-brand text-white">
            <Car size={16} />
          </span>
          CarNepal
        </Link>
        <nav className="hidden items-center gap-7 text-sm md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-gray-600 transition hover:text-brand">
              {l.label}
            </Link>
          ))}
        </nav>
        <div>
          {user ? (
            <UserMenu name={user.fullName} />
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-2 rounded-full border border-gray-200 px-4 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
            >
              <UserRound size={14} />
              Login / Sign Up
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
