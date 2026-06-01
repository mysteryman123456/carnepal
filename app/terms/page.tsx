import SiteShell from "@/components/SiteShell";

export default function TermsPage() {
  return (
    <SiteShell>
      <h1 className="text-3xl font-bold">Terms &amp; Conditions</h1>
      <div className="prose mt-4 max-w-3xl text-sm leading-relaxed text-gray-700">
        <p>By using CarNepal you agree to use the platform lawfully and accurately represent any vehicles you list.</p>
        <p>Listings, messages, and bookings are between users — CarNepal facilitates introductions but is not party to transactions.</p>
        <p>We may remove listings that violate the law or our policies.</p>
      </div>
    </SiteShell>
  );
}
