import SiteShell from "@/components/SiteShell";

export default function PrivacyPage() {
  return (
    <SiteShell>
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <div className="prose mt-4 max-w-3xl text-sm leading-relaxed text-gray-700">
        <p>We store the minimum data needed to run your account (name, email, phone, and listings).</p>
        <p>Passwords are hashed with bcrypt and sessions are signed JWTs stored in HttpOnly cookies.</p>
        <p>We don&apos;t sell your data. Contact support for export or deletion requests.</p>
      </div>
    </SiteShell>
  );
}
