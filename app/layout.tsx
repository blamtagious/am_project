import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "am_project — Connection Check",
  description: "Minimal Next.js deployment and API connectivity test dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
