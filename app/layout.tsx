import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl = "https://hudziunited.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Hudzi United | Teams, Coaches & Community",
  description:
    "Hudzi United showcases the teams it coaches and supports in Marlborough, Massachusetts. Explore AMSA Girls Soccer and meet the coaches behind Hudzi United.",
  openGraph: {
    title: "Hudzi United | Teams, Coaches & Community",
    description:
      "Explore the teams Hudzi United coaches and supports, starting with AMSA Girls Soccer in Marlborough, Massachusetts.",
    url: siteUrl,
    siteName: "Hudzi United",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Hudzi United | Teams, Coaches & Community",
    description:
      "Explore the teams Hudzi United coaches and supports, starting with AMSA Girls Soccer.",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#DA291C",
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
