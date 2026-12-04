import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = "https://hudziunited.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Hudzi United | Official Website Launching Soon",
  description:
    "A new chapter in football is on the way. Hudzi United is building a club around youth development, teamwork, community, and excellence in Marlborough, Massachusetts.",
  openGraph: {
    title: "Hudzi United | Official Website Launching Soon",
    description:
      "A new chapter in football is on the way. Meet Hudzi United, coming soon to Marlborough, Massachusetts.",
    url: siteUrl,
    siteName: "Hudzi United",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Hudzi United | Official Website Launching Soon",
    description:
      "A new chapter in football is on the way. Hudzi United is coming soon to Marlborough, Massachusetts.",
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
