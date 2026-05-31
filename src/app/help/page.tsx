import SiteShell from "@/components/SiteShell";

export default function HelpPage() {
  return (
    <SiteShell>
      <h1 className="text-3xl font-bold">Help Center</h1>
      <p className="mt-2 text-gray-500">Common questions and how-tos.</p>
      <div className="mt-6 space-y-4">
        {[
          ["How do I list a car?", "Sign up, go to Sell Your Car, fill out the listing form, and publish."],
          ["How do I rent a car?", "Open a rental listing, pick dates, and continue to book. We'll notify the host."],
          ["Is payment handled here?", "Not yet — payments happen directly with the seller or host."],
          ["Can I edit a listing?", "Yes, go to My Listings and click Edit Listing on the row."],
        ].map(([q, a]) => (
          <details key={q} className="card p-4">
            <summary className="cursor-pointer font-medium">{q}</summary>
            <p className="mt-2 text-sm text-gray-600">{a}</p>
          </details>
        ))}
      </div>
    </SiteShell>
  );
}
