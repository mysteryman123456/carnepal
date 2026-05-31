import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import SiteShell from "@/components/SiteShell";
import { connectDb } from "@/db/mongoose";
import { Message } from "@/db/models/Message";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  await connectDb();
  const inbox = await Message.find({ toUserId: user._id })
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("carId", "title coverImage")
    .populate("fromUserId", "fullName")
    .lean();

  return (
    <SiteShell>
      <h1 className="text-3xl font-bold">Messages</h1>
      <p className="text-gray-500">Inquiries from buyers and renters.</p>

      <div className="mt-6 space-y-3">
        {inbox.length === 0 ? (
          <div className="card p-10 text-center text-sm text-gray-500">No messages yet.</div>
        ) : (
          inbox.map((m: any) => (
            <div key={String(m._id)} className="card flex gap-4 p-4">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-md bg-gray-100">
                {m.carId?.coverImage ? (
                  <Image src={m.carId.coverImage} alt="" fill sizes="112px" className="object-cover" />
                ) : null}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <Link href={`/buy/${String(m.carId?._id)}`} className="text-sm font-semibold hover:text-brand">
                    {m.carId?.title ?? "Listing"}
                  </Link>
                  <span className="text-xs text-gray-400">
                    {new Date(m.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="text-xs text-gray-500">From {m.fromUserId?.fullName ?? "Unknown"}</div>
                <p className="mt-2 text-sm text-gray-700">{m.body}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </SiteShell>
  );
}
