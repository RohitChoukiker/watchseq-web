import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/auth-provider";

export const metadata: Metadata = {
  title: { default: "WatchSeq AI — Semantic Web Monitoring", template: "%s | WatchSeq AI" },
  description: "Tell WatchSeq what to watch in plain English. Get notified only when a change actually matters.",
  metadataBase: new URL("https://app.seqorbit.com"),
};

export const viewport: Viewport = { themeColor: "#111827", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="bg-background">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
