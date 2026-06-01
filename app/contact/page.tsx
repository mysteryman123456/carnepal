import SiteShell from "@/components/SiteShell";

export default function ContactPage() {
  return (
    <SiteShell>
      <h1 className="text-3xl font-bold">Contact Us</h1>
      <p className="mt-2 text-gray-500">We&apos;d love to hear from you.</p>
      <div className="card mt-6 max-w-md p-6 text-sm">
        <p>📧 support@carnepal.example</p>
        <p className="mt-2">📞 +977-1-4000000</p>
        <p className="mt-2">📍 Kathmandu, Nepal</p>
      </div>
    </SiteShell>
  );
}
