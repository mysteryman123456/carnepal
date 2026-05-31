import Link from "next/link";
import { Car, Facebook, Instagram, Linkedin, Twitter } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-16 bg-[#0B0F19] text-gray-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 text-white">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-brand">
              <Car size={16} />
            </span>
            <span className="text-lg font-semibold">CarNepal</span>
          </div>
          <p className="mt-4 max-w-xs text-sm text-gray-400">
            Nepal&apos;s trusted platform to buy or rent cars easily.
          </p>
          <div className="mt-5 flex gap-3 text-gray-400">
            <Facebook size={18} />
            <Twitter size={18} />
            <Instagram size={18} />
            <Linkedin size={18} />
          </div>
        </div>
        <div>
          <h4 className="font-semibold text-white">Quick Links</h4>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/buy" className="hover:text-white">Buy Cars</Link></li>
            <li><Link href="/rent" className="hover:text-white">Rent Cars</Link></li>
            <li><Link href="/sell" className="hover:text-white">Sell Your Car</Link></li>
            <li><Link href="/compare" className="hover:text-white">Compare Cars</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white">Support</h4>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/help" className="hover:text-white">Help Center</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
