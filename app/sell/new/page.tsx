import SiteShell from "@/components/SiteShell";
import NewListingForm from "./NewListingForm";

export default function NewListingPage() {
  return (
    <SiteShell>
      <h1 className="text-3xl font-bold">List Your Car</h1>
      <p className="text-gray-500">Fill in the details and publish your listing.</p>
      <div className="card mt-6 max-w-3xl p-6">
        <NewListingForm />
      </div>
    </SiteShell>
  );
}
