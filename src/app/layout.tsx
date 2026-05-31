import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CarNepal — Buy or Rent Cars Easily in Nepal",
  description: "Nepal's trusted platform to buy or rent cars easily.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-gray-900 antialiased">
        {children}
      </body>
    </html>
  );
}
