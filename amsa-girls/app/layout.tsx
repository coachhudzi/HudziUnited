import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = "https://amsagirls.hudziunited.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "AMSA Girls | Hudzi United",
  description:
    "The AMSA Girls site is in development. More information and updates will be shared here soon.",
  openGraph: {
    title: "AMSA Girls | Hudzi United",
    description:
      "A dedicated online home for AMSA Girls is in development. Check back for updates.",
    url: siteUrl,
    siteName: "Hudzi United AMSA Girls",
    locale: "en_US",
    type: "website",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0A2240",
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
