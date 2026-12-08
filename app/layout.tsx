import type { Metadata, Viewport } from "next";
import "./globals.css";

// System fonts only (no next/font/google): no extra requests, no third parties.
export const metadata: Metadata = {
  title: "EcoCentinela",
  description:
    "Community climate resilience: report hazards before the storm, verify the fix, and see what is coming in the next 48 hours.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
