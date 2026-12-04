import type { Metadata, Viewport } from "next";
import Script from "next/script";

const siteUrl = "https://amsagirls.hudziunited.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "AMSA Girls Soccer | 2026–27",
  description:
    "AMSA Girls Soccer schedules, team information, rankings, handbook, and program resources for the 2026–27 season.",
  openGraph: {
    title: "AMSA Girls Soccer | 2026–27",
    description:
      "Schedules, team information, rankings, handbook, and program resources for AMSA Girls Soccer.",
    url: siteUrl,
    siteName: "AMSA Girls Soccer",
    locale: "en_US",
    type: "website",
    images: ["/assets/brand/amsa-eagles-logo.jpeg"],
  },
  icons: {
    icon: "/assets/brand/amsa-eagles-logo.jpeg",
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
      <head>
        {/* This stylesheet is also linked by the standalone legacy HTML pages. */}
        {/* eslint-disable-next-line @next/next/no-css-tags */}
        <link rel="stylesheet" href="/assets/site.css" />
        <Script src="/assets/data.js" strategy="beforeInteractive" />
      </head>
      <body data-page="home">
        {children}
        <Script src="/assets/site.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
