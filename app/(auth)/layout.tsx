export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-gray-50 px-4 py-10">
      <div className="card w-full max-w-md p-8">{children}</div>
    </main>
  );
}
