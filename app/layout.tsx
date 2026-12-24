import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Paw & Pause",
  description: "Small steps, a happier life.",
  applicationName: "Paw & Pause",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Paw & Pause" },
  manifest: "/manifest.json",
};
export const viewport: Viewport = {
  themeColor: "#eae7de", width: "device-width", initialScale: 1, viewportFit: "cover",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
